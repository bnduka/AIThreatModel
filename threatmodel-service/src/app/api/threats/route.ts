import { NextRequest, NextResponse } from 'next/server';
import { AIGenerationRequest } from '@/lib/models/types';
import { aiGenerator } from '@/lib/ai/ai-generator';
import { calculateRiskScore } from '@/lib/stride/stride-utils';

export async function POST(request: NextRequest) {
  try {
    const body: AIGenerationRequest = await request.json();

    if (!body.businessCase || body.businessCase.trim().length === 0) {
      return NextResponse.json(
        { error: 'Business case is required' },
        { status: 400 }
      );
    }

    // Generate threats using AI
    const threats = await aiGenerator.generateThreats(body);

    // Calculate risk scores for each threat
    const threatsWithScores = threats.map(threat => ({
      ...threat,
      riskScore: calculateRiskScore(threat.likelihood, threat.impact),
    }));

    // Generate recommendations
    const recommendations = await aiGenerator.generateRecommendations(
      threatsWithScores,
      body.businessCase
    );

    // Create summary
    const summary = `Threat model analysis generated for: "${body.businessCase}". Identified ${threatsWithScores.length} potential threats across STRIDE categories with risk-based prioritization.`;

    return NextResponse.json({
      success: true,
      threats: threatsWithScores,
      summary,
      recommendations,
    });
  } catch (error) {
    console.error('Error in threat generation API:', error);
    return NextResponse.json(
      { error: 'Failed to generate threat model' },
      { status: 500 }
    );
  }
}
