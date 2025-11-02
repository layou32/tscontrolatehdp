import Tesseract from 'tesseract.js';
import { format } from 'date-fns';

export const ocrService = {
  /**
   * Compress image before processing
   */
  async compressImage(imageFile, maxWidth = 1920, maxHeight = 1920, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(imageFile);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              resolve(new File([blob], imageFile.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              }));
            },
            'image/jpeg',
            quality
          );
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  },

  /**
   * Process receipt image and extract data
   */
  async processReceipt(imageFile, onProgress = null) {
    try {
      console.log('Starting OCR processing...');

      // Compress image first
      const compressedImage = await this.compressImage(imageFile);
      console.log('Image compressed from', imageFile.size, 'to', compressedImage.size);

      // Create Tesseract worker with progress callback
      const worker = await Tesseract.createWorker('spa', 1, {
        logger: (m) => {
          if (onProgress && m.status === 'recognizing text') {
            onProgress(m.progress);
          }
        }
      });

      // Process image
      const { data: { text, confidence } } = await worker.recognize(compressedImage);

      console.log('OCR Text:', text);
      console.log('OCR Confidence:', confidence);

      // Parse the extracted text
      const extractedData = this.parseReceiptText(text);
      extractedData.confidence = confidence;

      // Cleanup worker
      await worker.terminate();

      return extractedData;
    } catch (error) {
      console.error('Error processing receipt:', error);
      throw error;
    }
  },

  /**
   * Parse receipt text to extract structured data
   */
  parseReceiptText(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);

    // Extract amount
    const amount = this.extractAmount(lines);

    // Extract date
    const date = this.extractDate(lines);

    // Extract merchant/store name (usually first few lines)
    const merchant = this.extractMerchant(lines);

    return {
      amount,
      date,
      merchant,
      rawText: text
    };
  },

  /**
   * Extract amount from receipt text
   */
  extractAmount(lines) {
    // Common patterns for totals in receipts (Spanish and common variations)
    const totalPatterns = [
      /total\s*a?\s*pagar[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /total[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /suma[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /importe\s*total[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /importe[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /monto\s*total[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /monto[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /a\s*pagar[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /subtotal[:\s]*\$?\s*([\d,]+\.?\d*)/i,
      /\$\s*([\d,]+\.?\d*)(?:\s*MXN|\s*pesos)?/i,
      /([\d,]+\.?\d*)\s*(?:MXN|pesos)/i
    ];

    // Try patterns with priority
    for (const line of lines) {
      for (const pattern of totalPatterns) {
        const match = line.match(pattern);
        if (match) {
          // Clean and parse the amount
          const amountStr = match[1].replace(/,/g, '').replace(/\s/g, '');
          const amount = parseFloat(amountStr);
          if (!isNaN(amount) && amount > 0 && amount < 1000000) { // Reasonable limit
            return amount;
          }
        }
      }
    }

    // If no total found, try to find numbers near "total" keywords
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (line.includes('total') || line.includes('pagar') || line.includes('importe')) {
        // Check this line and next 2 lines for numbers
        for (let j = i; j < Math.min(i + 3, lines.length); j++) {
          const numberMatches = lines[j].match(/[\d,]+\.?\d*/g);
          if (numberMatches) {
            for (const num of numberMatches) {
              const parsed = parseFloat(num.replace(/,/g, ''));
              if (!isNaN(parsed) && parsed > 0 && parsed < 1000000) {
                return parsed;
              }
            }
          }
        }
      }
    }

    // Last resort: find the largest reasonable number
    const amounts = [];
    for (const line of lines) {
      const numberMatches = line.match(/[\d,]+\.?\d*/g);
      if (numberMatches) {
        numberMatches.forEach(num => {
          const parsed = parseFloat(num.replace(/,/g, ''));
          if (!isNaN(parsed) && parsed > 10 && parsed < 1000000) { // Between 10 and 1M
            amounts.push(parsed);
          }
        });
      }
    }

    return amounts.length > 0 ? Math.max(...amounts) : null;
  },

  /**
   * Extract date from receipt text
   */
  extractDate(lines) {
    // Common date patterns
    const datePatterns = [
      // DD/MM/YYYY or DD-MM-YYYY
      /(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/,
      // DD de MONTH de YYYY
      /(\d{1,2})\s+de\s+(\w+)\s+de\s+(\d{4})/i,
      // YYYY-MM-DD
      /(\d{4})[/-](\d{1,2})[/-](\d{1,2})/
    ];

    const monthNames = {
      'enero': '01', 'ene': '01',
      'febrero': '02', 'feb': '02',
      'marzo': '03', 'mar': '03',
      'abril': '04', 'abr': '04',
      'mayo': '05', 'may': '05',
      'junio': '06', 'jun': '06',
      'julio': '07', 'jul': '07',
      'agosto': '08', 'ago': '08',
      'septiembre': '09', 'sep': '09',
      'octubre': '10', 'oct': '10',
      'noviembre': '11', 'nov': '11',
      'diciembre': '12', 'dic': '12'
    };

    for (const line of lines) {
      for (const pattern of datePatterns) {
        const match = line.match(pattern);
        if (match) {
          try {
            let dateStr;

            if (pattern.source.includes('de')) {
              // DD de MONTH de YYYY format
              const day = match[1].padStart(2, '0');
              const month = monthNames[match[2].toLowerCase()] || '01';
              const year = match[3];
              dateStr = `${year}-${month}-${day}`;
            } else if (match[1].length === 4) {
              // YYYY-MM-DD format
              dateStr = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
            } else {
              // DD/MM/YYYY format
              const day = match[1].padStart(2, '0');
              const month = match[2].padStart(2, '0');
              const year = match[3].length === 2 ? `20${match[3]}` : match[3];
              dateStr = `${year}-${month}-${day}`;
            }

            return dateStr;
          } catch (error) {
            continue;
          }
        }
      }
    }

    // If no date found, return today's date
    return format(new Date(), 'yyyy-MM-dd');
  },

  /**
   * Extract merchant/store name from receipt
   */
  extractMerchant(lines) {
    // Usually the first non-empty line or the longest line in the first 5 lines
    const topLines = lines.slice(0, 8);

    // Known store patterns
    const storePatterns = [
      /(?:tienda|comercio|establecimiento)[:\s]*(.+)/i,
      /^([A-Z][A-Za-z\s&]+(?:S\.A\.|SA|S\.R\.L\.|SRL)?)/,
      /^([A-Z\s]{3,})/
    ];

    // Try known patterns first
    for (const line of topLines) {
      for (const pattern of storePatterns) {
        const match = line.match(pattern);
        if (match && match[1]) {
          return match[1].trim();
        }
      }
    }

    // Filter out lines that look like addresses, dates, or numbers
    const cleanedLines = topLines.filter(line => {
      const lower = line.toLowerCase();
      return !line.match(/^[\d\s-()]+$/) && // Not just numbers
             !line.match(/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/) && // Not a date
             !line.match(/^[A-Z]{2,}\s+\d+/) && // Not address-like
             !lower.includes('rfc') &&
             !lower.includes('tel') &&
             !lower.includes('teléfono') &&
             !lower.includes('dirección') &&
             !lower.includes('calle') &&
             !lower.includes('avenida') &&
             line.length > 3 && // At least some content
             line.length < 50; // Not too long (probably not a store name)
    });

    if (cleanedLines.length > 0) {
      // Return the line with most uppercase letters (usually store name is capitalized)
      return cleanedLines.reduce((a, b) => {
        const aUpperCount = (a.match(/[A-Z]/g) || []).length;
        const bUpperCount = (b.match(/[A-Z]/g) || []).length;
        return aUpperCount > bUpperCount ? a : b;
      }).trim();
    }

    return topLines[0] || '';
  }
};
