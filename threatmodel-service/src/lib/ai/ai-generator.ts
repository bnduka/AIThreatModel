import { AIGenerationRequest, Threat } from '../models/types';

// OpenAI integration for threat generation
export class AIThreatGenerator {
  private apiKey: string;
  private model: string;
  private apiEndpoint: string = 'https://api.openai.com/v1/chat/completions';

  constructor(apiKey?: string, model: string = 'gpt-4o-mini') {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY || '';
    this.model = model;
  }

  async generateThreats(request: AIGenerationRequest): Promise<Threat[]> {
    try {
      // Try to use OpenAI API if key is available
      if (this.apiKey) {
        return await this.generateThreatsWithOpenAI(request.businessCase, request.threatCount || 15);
      } else {
        console.warn('No OpenAI API key provided, using mock threat generation');
        return this.generateMockThreats(request.businessCase, request.threatCount || 15);
      }
    } catch (error) {
      console.error('Error generating threats:', error);
      // Fall back to mock generation on error
      return this.generateMockThreats(request.businessCase, request.threatCount || 15);
    }
  }

  private async generateThreatsWithOpenAI(businessCase: string, count: number): Promise<Threat[]> {
    const prompt = `You are a cybersecurity expert specializing in threat modeling using the STRIDE framework. 
    
    Analyze the following business case and generate ${count} realistic security threats across STRIDE categories (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).
    
    Business Case:
    ${businessCase}
    
    For each threat, provide:
    1. A specific, realistic threat title
    2. A detailed technical description
    3. One of: High, Medium, Low for impact
    4. One of: High, Medium, Low for likelihood
    5. Specific mitigation strategies
    6. Relevant security controls
    
    Format your response as a JSON array with objects containing: category, title, description, impact, likelihood, mitigation, controls (array).
    
    Make sure to:
    - Generate multiple threats per STRIDE category (not just one per category)
    - Be specific to the business case provided
    - Include realistic, actionable threats
    - Vary the impact and likelihood levels
    - Provide specific, technical mitigation strategies
    - Include multiple relevant controls for each threat`;

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 4000,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('OpenAI API error:', error);
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('Could not parse threat data from OpenAI response');
      }

      const threatsData = JSON.parse(jsonMatch[0]);

      // Convert to Threat objects with risk scoring
      return threatsData.map((threat: any, index: number) => ({
        id: `threat-${Date.now()}-${index}`,
        category: this.normalizeCategory(threat.category),
        title: threat.title || 'Unnamed Threat',
        description: threat.description || '',
        impact: this.normalizeLevel(threat.impact),
        likelihood: this.normalizeLevel(threat.likelihood),
        riskScore: this.calculateRiskScore(threat.impact, threat.likelihood),
        mitigation: threat.mitigation || '',
        controls: Array.isArray(threat.controls) ? threat.controls : [threat.controls || 'Unknown'],
      })).slice(0, count);
    } catch (error) {
      console.error('OpenAI generation failed:', error);
      throw error;
    }
  }

  private normalizeCategory(category: string): any {
    const normalized = category.trim();
    const categories = ['Spoofing', 'Tampering', 'Repudiation', 'InformationDisclosure', 'DenialOfService', 'ElevationOfPrivilege'];
    
    for (const cat of categories) {
      if (normalized.toLowerCase().includes(cat.toLowerCase())) {
        return cat;
      }
    }
    
    return 'Spoofing'; // Default fallback
  }

  private normalizeLevel(level: string): 'High' | 'Medium' | 'Low' {
    const normalized = level.trim().toLowerCase();
    if (normalized.includes('high')) return 'High';
    if (normalized.includes('medium') || normalized.includes('med')) return 'Medium';
    return 'Low';
  }

  private calculateRiskScore(impact: string, likelihood: string): number {
    const impactMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
    const likelihoodMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
    
    const impactScore = impactMap[this.normalizeLevel(impact)] || 1;
    const likelihoodScore = likelihoodMap[this.normalizeLevel(likelihood)] || 1;
    
    return impactScore * likelihoodScore;
  }

  private generateMockThreats(businessCase: string, count: number): Threat[] {
    const threats: Threat[] = [];

    const mockThreatsDatabase = [
      // Spoofing threats
      {
        category: 'Spoofing',
        title: 'User Identity Spoofing via Weak Authentication',
        description: 'Attackers may impersonate legitimate users by exploiting weak authentication mechanisms or password reuse.',
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Implement multi-factor authentication (MFA), OAuth 2.0, and enforce strong password policies.',
        controls: ['MFA', 'Strong Password Policy', 'Account Lockout', 'CAPTCHA'],
      },
      {
        category: 'Spoofing',
        title: 'Session Hijacking',
        description: 'Attackers intercept and hijack user sessions to impersonate users without proper authentication.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Use secure session tokens, HTTPS with secure cookies, and implement session timeout mechanisms.',
        controls: ['HTTPS', 'Secure Cookies', 'Session Timeout', 'Token Rotation'],
      },
      {
        category: 'Spoofing',
        title: 'API Key/Credential Exposure',
        description: 'Hardcoded API keys or credentials exposed in code repositories or logs enable attacker impersonation.',
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Use environment variables, secrets management systems, and rotate credentials regularly.',
        controls: ['Secrets Manager', 'Environment Variables', 'Credential Rotation', 'Code Scanning'],
      },
      {
        category: 'Spoofing',
        title: 'Email Spoofing for Social Engineering',
        description: 'Attackers send fraudulent emails appearing to be from trusted sources to trick users.',
        impact: 'Medium',
        likelihood: 'High',
        mitigation: 'Implement SPF, DKIM, DMARC, and user security awareness training.',
        controls: ['SPF/DKIM/DMARC', 'Email Filtering', 'User Training', 'Email Authentication'],
      },
      // Tampering threats
      {
        category: 'Tampering',
        title: 'Data Tampering in Transit',
        description: 'Sensitive data could be modified during transmission if not properly encrypted.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Use TLS/SSL encryption for all data in transit and implement digital signatures.',
        controls: ['TLS/SSL', 'Digital Signatures', 'Message Authentication', 'HTTPS'],
      },
      {
        category: 'Tampering',
        title: 'SQL Injection Attacks',
        description: 'Attackers inject malicious SQL commands to modify or delete database data.',
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Use parameterized queries, ORM frameworks, and input validation.',
        controls: ['Parameterized Queries', 'Input Validation', 'WAF', 'Least Privilege DB Access'],
      },
      {
        category: 'Tampering',
        title: 'Unauthorized Configuration Changes',
        description: 'Attackers modify system configurations to create backdoors or disable security controls.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Implement RBAC, configuration management, and audit logging.',
        controls: ['RBAC', 'Configuration Management', 'Audit Logging', 'Change Control'],
      },
      {
        category: 'Tampering',
        title: 'Man-in-the-Middle (MITM) Attacks',
        description: 'Attackers intercept communications to eavesdrop or modify data in transit.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Enforce TLS/SSL, certificate pinning, and use secure protocols.',
        controls: ['TLS/SSL', 'Certificate Pinning', 'Public Key Pinning', 'Secure Protocols'],
      },
      // Information Disclosure threats
      {
        category: 'InformationDisclosure',
        title: 'Exposure of Sensitive Data at Rest',
        description: 'Confidential information could be accessed by unauthorized parties from storage systems.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Implement data encryption at rest, access controls, and regular security audits.',
        controls: ['Encryption at Rest', 'Access Control', 'Key Management', 'Regular Audits'],
      },
      {
        category: 'InformationDisclosure',
        title: 'Information Disclosure through Error Messages',
        description: 'Verbose error messages reveal sensitive system information to attackers.',
        impact: 'Medium',
        likelihood: 'High',
        mitigation: 'Implement generic error messages and log detailed errors server-side only.',
        controls: ['Generic Errors', 'Server-side Logging', 'Error Handling', 'Security Headers'],
      },
      {
        category: 'InformationDisclosure',
        title: 'Data Leakage via Backup Files',
        description: 'Unencrypted or unprotected backup files expose sensitive data.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Encrypt backups, secure backup storage, and implement retention policies.',
        controls: ['Backup Encryption', 'Secure Storage', 'Access Control', 'Audit Logs'],
      },
      {
        category: 'InformationDisclosure',
        title: 'API Information Disclosure',
        description: 'Unprotected API endpoints expose sensitive information to unauthorized users.',
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Implement API authentication, rate limiting, and response filtering.',
        controls: ['API Authentication', 'Rate Limiting', 'Response Filtering', 'API Gateway'],
      },
      // Repudiation threats
      {
        category: 'Repudiation',
        title: 'Lack of Activity Logging',
        description: 'Users may deny performing critical actions due to absence of audit trails.',
        impact: 'Medium',
        likelihood: 'High',
        mitigation: 'Implement comprehensive logging for all critical actions with tamper protection.',
        controls: ['Audit Logging', 'Log Protection', 'Centralized Logging', 'Log Retention'],
      },
      {
        category: 'Repudiation',
        title: 'Insufficient Transaction Records',
        description: 'Lack of transaction logging prevents accountability in financial systems.',
        impact: 'Medium',
        likelihood: 'Medium',
        mitigation: 'Implement transaction logging, non-repudiation mechanisms, and digital signatures.',
        controls: ['Transaction Logging', 'Digital Signatures', 'Non-repudiation', 'Timestamps'],
      },
      {
        category: 'Repudiation',
        title: 'Log Tampering and Deletion',
        description: 'Attackers delete or modify logs to cover their tracks.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Use immutable logs, WORM storage, and centralized logging with protection.',
        controls: ['Immutable Logs', 'WORM Storage', 'Centralized Logging', 'Log Monitoring'],
      },
      // Denial of Service threats
      {
        category: 'DenialOfService',
        title: 'DDoS Attacks',
        description: 'Large-scale network attacks overwhelm systems with traffic causing unavailability.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Implement DDoS mitigation services, rate limiting, and redundant infrastructure.',
        controls: ['DDoS Protection', 'Rate Limiting', 'Load Balancing', 'Traffic Filtering'],
      },
      {
        category: 'DenialOfService',
        title: 'Resource Exhaustion',
        description: 'Attackers exhaust system resources (CPU, memory, disk) causing service degradation.',
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Implement resource quotas, monitoring, and auto-scaling.',
        controls: ['Resource Quotas', 'Monitoring', 'Auto-scaling', 'Rate Limiting'],
      },
      {
        category: 'DenialOfService',
        title: 'Application-Level DoS',
        description: 'Crafted requests cause application crashes or excessive processing.',
        impact: 'Medium',
        likelihood: 'High',
        mitigation: 'Implement input validation, timeouts, and request throttling.',
        controls: ['Input Validation', 'Request Timeouts', 'Throttling', 'WAF'],
      },
      // Elevation of Privilege threats
      {
        category: 'ElevationOfPrivilege',
        title: 'Privilege Escalation via Unpatched Vulnerabilities',
        description: 'Attackers exploit unpatched security vulnerabilities to gain elevated privileges.',
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Implement regular patching, vulnerability scanning, and least privilege principle.',
        controls: ['Patch Management', 'Vulnerability Scanning', 'Least Privilege', 'Code Review'],
      },
      {
        category: 'ElevationOfPrivilege',
        title: 'Insecure Role-Based Access Control',
        description: 'Flawed RBAC implementation allows users to access resources beyond their role.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Implement proper RBAC, regular access reviews, and principle of least privilege.',
        controls: ['RBAC', 'Access Reviews', 'Separation of Duties', 'Audit Logging'],
      },
    ];

    // Shuffle and select threats
    const shuffled = [...mockThreatsDatabase].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length)).map((threat, index) => ({
      id: `threat-${Date.now()}-${index}`,
      category: threat.category as any,
      title: threat.title,
      description: threat.description,
      impact: threat.impact as any,
      likelihood: threat.likelihood as any,
      riskScore: this.calculateRiskScore(threat.impact, threat.likelihood),
      mitigation: threat.mitigation,
      controls: threat.controls,
    }));
  }

  async generateRecommendations(threats: Threat[], businessContext: string): Promise<string[]> {
    try {
      // Try to use OpenAI API if key is available
      if (this.apiKey) {
        return await this.generateRecommendationsWithOpenAI(threats, businessContext);
      } else {
        return this.generateMockRecommendations(threats);
      }
    } catch (error) {
      console.error('Error generating recommendations:', error);
      return this.generateMockRecommendations(threats);
    }
  }

  private async generateRecommendationsWithOpenAI(threats: Threat[], businessContext: string): Promise<string[]> {
    const threatsText = threats.map(t => `- ${t.category}: ${t.title} (Risk Score: ${t.riskScore}, Impact: ${t.impact})`).join('\n');
    
    const prompt = `You are a cybersecurity expert. Based on the following threats identified in a security analysis, provide 5-7 specific, actionable security recommendations to mitigate these threats.

Business Context:
${businessContext}

Identified Threats:
${threatsText}

Provide recommendations that:
1. Are specific and actionable
2. Address the highest-risk threats first
3. Consider industry best practices
4. Include implementation guidance where relevant
5. Are prioritized by impact

Format your response as a JSON array of recommendation strings.`;

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 1500,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('Could not parse recommendations from OpenAI response');
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('OpenAI recommendations failed:', error);
      throw error;
    }
  }

  private generateMockRecommendations(threats: Threat[]): string[] {
    const recommendations: string[] = [];

    const highRiskThreats = threats.filter(t => t.impact === 'High');
    if (highRiskThreats.length > 0) {
      recommendations.push('Address high-risk threats immediately with priority mitigation measures and assign dedicated resources for remediation');
    }

    const spoofingThreats = threats.filter(t => t.category === 'Spoofing');
    if (spoofingThreats.length > 0) {
      recommendations.push('Implement or strengthen authentication mechanisms including multi-factor authentication (MFA) and single sign-on (SSO)');
    }

    const tamperingThreats = threats.filter(t => t.category === 'Tampering');
    if (tamperingThreats.length > 0) {
      recommendations.push('Deploy input validation, parameterized queries, and Web Application Firewall (WAF) to prevent tampering attacks');
    }

    const disclosureThreats = threats.filter(t => t.category === 'InformationDisclosure');
    if (disclosureThreats.length > 0) {
      recommendations.push('Enhance data protection with encryption at rest and in transit, and enforce strict access controls');
    }

    const dosThreats = threats.filter(t => t.category === 'DenialOfService');
    if (dosThreats.length > 0) {
      recommendations.push('Implement DDoS mitigation services, rate limiting, load balancing, and auto-scaling capabilities');
    }

    const privThreats = threats.filter(t => t.category === 'ElevationOfPrivilege');
    if (privThreats.length > 0) {
      recommendations.push('Enforce the principle of least privilege with role-based access control (RBAC) and conduct regular access reviews');
    }

    const repThreats = threats.filter(t => t.category === 'Repudiation');
    if (repThreats.length > 0) {
      recommendations.push('Establish comprehensive audit logging with centralized log management and implement log protection mechanisms');
    }

    recommendations.push('Establish a regular security assessment and penetration testing program to identify emerging threats');
    recommendations.push('Conduct security awareness training for all team members and implement security champions program');

    return recommendations.slice(0, 7);
  }
}

export const aiGenerator = new AIThreatGenerator();
