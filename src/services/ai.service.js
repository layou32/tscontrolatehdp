import { defaultCategories } from '../data/defaultCategories';

/**
 * AI Service for expense categorization
 * Uses Claude API for intelligent categorization
 */

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

export const aiService = {
  /**
   * Check if AI service is available
   */
  isAvailable() {
    return !!import.meta.env.VITE_ANTHROPIC_API_KEY;
  },

  /**
   * Suggest category based on expense description
   */
  async suggestCategory(description, amount = null, merchant = null) {
    try {
      // If API key is not available, use fallback
      if (!this.isAvailable()) {
        return this.fallbackCategorization(description);
      }

      const availableCategories = defaultCategories
        .filter(c => c.type === 'expense' || c.type === 'both')
        .map(c => c.name);

      const prompt = this.buildPrompt(description, amount, merchant, availableCategories);

      const response = await fetch(CLAUDE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
          'anthropic-version': ANTHROPIC_VERSION
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 200,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        })
      });

      if (!response.ok) {
        console.error('Error from Claude API:', await response.text());
        return this.fallbackCategorization(description);
      }

      const data = await response.json();
      const suggestion = this.parseResponse(data.content[0].text, availableCategories);

      return {
        category: suggestion.category,
        confidence: suggestion.confidence,
        reasoning: suggestion.reasoning,
        source: 'ai'
      };
    } catch (error) {
      console.error('Error suggesting category:', error);
      return this.fallbackCategorization(description);
    }
  },

  /**
   * Build prompt for Claude API
   */
  buildPrompt(description, amount, merchant, categories) {
    let prompt = `Eres un asistente de categorización de gastos. Tu trabajo es sugerir la categoría más apropiada para un gasto basándote en su descripción.

Categorías disponibles: ${categories.join(', ')}

Detalles del gasto:
- Descripción: ${description}`;

    if (amount) {
      prompt += `\n- Monto: $${amount}`;
    }

    if (merchant) {
      prompt += `\n- Establecimiento: ${merchant}`;
    }

    prompt += `\n\nResponde en el siguiente formato JSON:
{
  "category": "nombre de la categoría",
  "confidence": "high|medium|low",
  "reasoning": "breve explicación de por qué elegiste esta categoría"
}

Elige SOLO una de las categorías disponibles. La categoría debe estar escrita exactamente como aparece en la lista.`;

    return prompt;
  },

  /**
   * Parse Claude API response
   */
  parseResponse(text, availableCategories) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);

        // Validate category exists
        if (availableCategories.includes(parsed.category)) {
          return {
            category: parsed.category,
            confidence: parsed.confidence || 'medium',
            reasoning: parsed.reasoning || 'Sugerencia basada en IA'
          };
        }
      }

      // If parsing failed, try to find any category mentioned in the text
      for (const category of availableCategories) {
        if (text.toLowerCase().includes(category.toLowerCase())) {
          return {
            category,
            confidence: 'low',
            reasoning: 'Categoría detectada en respuesta'
          };
        }
      }

      return {
        category: 'Otros',
        confidence: 'low',
        reasoning: 'No se pudo determinar una categoría específica'
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return {
        category: 'Otros',
        confidence: 'low',
        reasoning: 'Error al procesar respuesta'
      };
    }
  },

  /**
   * Fallback categorization using keyword matching
   */
  fallbackCategorization(description) {
    const descLower = description.toLowerCase();

    const keywords = {
      'Comida': ['restaurante', 'comida', 'cena', 'almuerzo', 'desayuno', 'comida rápida', 'pizza', 'hamburguesa', 'café', 'bar', 'taco', 'torta'],
      'Transporte': ['uber', 'taxi', 'metro', 'transporte', 'gasolina', 'combustible', 'estacionamiento', 'peaje', 'autobús', 'camión'],
      'Entretenimiento': ['cine', 'teatro', 'concierto', 'netflix', 'spotify', 'juego', 'videojuego', 'streaming', 'diversión'],
      'Compras': ['tienda', 'shopping', 'mall', 'mercado', 'supermercado', 'amazon', 'mercadolibre', 'liverpool', 'walmart', 'oxxo'],
      'Salud': ['doctor', 'médico', 'farmacia', 'medicina', 'hospital', 'clínica', 'consulta', 'análisis', 'laboratorio'],
      'Servicios': ['luz', 'agua', 'gas', 'internet', 'teléfono', 'cable', 'servicio', 'suscripción'],
      'Educación': ['escuela', 'universidad', 'curso', 'libro', 'material escolar', 'colegiatura', 'matrícula'],
      'Hogar': ['renta', 'alquiler', 'muebles', 'decoración', 'jardín', 'limpieza', 'mantenimiento'],
      'Ropa': ['ropa', 'zapatos', 'vestido', 'pantalón', 'camisa', 'boutique', 'zapatería']
    };

    for (const [category, words] of Object.entries(keywords)) {
      for (const word of words) {
        if (descLower.includes(word)) {
          return {
            category,
            confidence: 'medium',
            reasoning: `Detectado por palabra clave: "${word}"`,
            source: 'keywords'
          };
        }
      }
    }

    return {
      category: 'Otros',
      confidence: 'low',
      reasoning: 'No se encontró coincidencia con palabras clave',
      source: 'default'
    };
  },

  /**
   * Batch categorize multiple expenses
   */
  async batchCategorize(expenses) {
    try {
      const results = [];

      for (const expense of expenses) {
        if (!expense.category || expense.category === 'Otros') {
          const suggestion = await this.suggestCategory(
            expense.description,
            expense.amount,
            expense.merchant
          );
          results.push({
            ...expense,
            suggestedCategory: suggestion.category,
            confidence: suggestion.confidence,
            reasoning: suggestion.reasoning
          });
        } else {
          results.push(expense);
        }

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      return results;
    } catch (error) {
      console.error('Error in batch categorization:', error);
      return expenses;
    }
  },

  /**
   * Learn from user corrections (future enhancement)
   * This can be used to improve categorization over time
   */
  async recordCorrection(originalDescription, suggestedCategory, actualCategory) {
    try {
      // Store correction for future learning
      // This could be saved to a user's learning data in Firestore
      console.log('Recording correction:', {
        description: originalDescription,
        suggested: suggestedCategory,
        actual: actualCategory
      });

      // TODO: Implement learning storage in Firestore
      // await addDoc(collection(db, 'ai_corrections'), {
      //   userId,
      //   description: originalDescription,
      //   suggestedCategory,
      //   actualCategory,
      //   timestamp: Timestamp.now()
      // });

      return true;
    } catch (error) {
      console.error('Error recording correction:', error);
      return false;
    }
  }
};
