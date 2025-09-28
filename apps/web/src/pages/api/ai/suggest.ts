import { NextApiRequest, NextApiResponse } from 'next';

interface PaymentHistory {
  provider: string;
  amount: number;
  asset: string;
  savingsAmount: number;
  date: string;
}

interface AIRequest {
  paymentHistory: PaymentHistory[];
  currentSavingsRate?: number;
  userGoals?: string[];
}

interface AISuggestion {
  type: 'savings_rate' | 'payment_optimization' | 'asset_diversification' | 'general';
  title: string;
  description: string;
  actionable: boolean;
  priority: 'high' | 'medium' | 'low';
  impact?: string;
}

interface AIResponse {
  suggestions: AISuggestion[];
  summary: string;
}

interface ErrorResponse {
  error: string;
}

// Mock suggestions for fallback
const getMockSuggestions = (paymentHistory: PaymentHistory[]): AIResponse => {
  const totalSpent = paymentHistory.reduce((sum, payment) => sum + payment.amount, 0);
  const totalSaved = paymentHistory.reduce((sum, payment) => sum + payment.savingsAmount, 0);
  const avgSavingsRate = totalSpent > 0 ? (totalSaved / totalSpent) * 100 : 0;

  const suggestions: AISuggestion[] = [
    {
      type: 'savings_rate',
      title: 'Optimize Your Savings Rate',
      description: `You're currently saving ${avgSavingsRate.toFixed(1)}% on average. Consider increasing your overdraw rate to 15-20% for better long-term savings.`,
      actionable: true,
      priority: 'high',
      impact: 'Could increase monthly savings by $50-100'
    },
    {
      type: 'payment_optimization',
      title: 'Bundle Similar Payments',
      description: 'You have multiple entertainment subscriptions. Consider timing them together to maximize batch payment benefits.',
      actionable: true,
      priority: 'medium',
      impact: 'Reduce transaction fees by ~$5/month'
    },
    {
      type: 'asset_diversification',
      title: 'Diversify Your Savings Assets',
      description: 'Currently saving in one asset type. Consider spreading across ALGO, USDT, and other stablecoins for better risk management.',
      actionable: true,
      priority: 'medium',
      impact: 'Reduce portfolio risk'
    }
  ];

  return {
    suggestions,
    summary: `Based on your ${paymentHistory.length} recent payments totaling $${totalSpent.toFixed(2)}, you have good savings habits but could optimize your rates and diversification strategy.`
  };
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AIResponse | ErrorResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { paymentHistory, currentSavingsRate, userGoals }: AIRequest = req.body;

  if (!paymentHistory || !Array.isArray(paymentHistory)) {
    return res.status(400).json({ error: 'Payment history is required' });
  }

  const anthropicApiKey = process.env.ANTHROPIC_API_KEY;

  if (!anthropicApiKey) {
    // Return mock suggestions if API key not configured
    console.log('Anthropic API key not configured, using mock suggestions');
    return res.status(200).json(getMockSuggestions(paymentHistory));
  }

  try {
    // Prepare context for Anthropic
    const context = `
User's Payment History:
${paymentHistory.map(p =>
  `- ${p.provider}: $${p.amount} ${p.asset} (saved: $${p.savingsAmount}) on ${p.date}`
).join('\n')}

Current Savings Rate: ${currentSavingsRate || 'Unknown'}%
User Goals: ${userGoals?.join(', ') || 'None specified'}

Please analyze this payment history and provide actionable suggestions for:
1. Optimizing savings rates
2. Improving payment timing
3. Asset diversification strategies
4. General financial wellness tips

Return suggestions in JSON format with type, title, description, actionable boolean, priority, and impact fields.
`;

    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: context
          }
        ]
      })
    });

    if (!anthropicResponse.ok) {
      throw new Error(`Anthropic API failed: ${anthropicResponse.status}`);
    }

    const result = await anthropicResponse.json();
    const aiContent = result.content[0].text;

    // Try to parse AI response as JSON, fallback to mock if parsing fails
    try {
      const aiSuggestions = JSON.parse(aiContent);
      return res.status(200).json(aiSuggestions);
    } catch (parseError) {
      console.warn('Failed to parse AI response, using mock suggestions');
      return res.status(200).json(getMockSuggestions(paymentHistory));
    }

  } catch (error) {
    console.error('Error calling Anthropic API:', error);

    // Fallback to mock suggestions on error
    console.log('Falling back to mock suggestions due to API error');
    return res.status(200).json(getMockSuggestions(paymentHistory));
  }
}