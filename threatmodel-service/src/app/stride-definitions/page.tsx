'use client';

import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';

const strideDefinitions = [
  {
    category: 'Spoofing',
    shortDescription: 'Identity Spoofing',
    definition:
      'Spoofing involves an attacker pretending to be someone or something they are not. This includes impersonating users, systems, or services to gain unauthorized access or manipulate systems into performing unintended actions.',
    examples: [
      'Weak or brute-forced passwords allowing unauthorized login',
      'Compromised credentials leading to account takeover',
      'Forged authentication tokens or session hijacking',
      'Email spoofing and phishing attacks',
      'IP spoofing to impersonate network sources',
      'API key or credential exposure in code repositories',
    ],
    mitigations: [
      'Implement Multi-Factor Authentication (MFA)',
      'Use strong password policies with complexity requirements',
      'Deploy Single Sign-On (SSO) solutions',
      'Implement OAuth 2.0 and OpenID Connect',
      'Use secure session management with token rotation',
      'Store credentials in secure vaults (HashiCorp Vault, AWS Secrets Manager)',
      'Implement email authentication (SPF, DKIM, DMARC)',
      'Regular password resets and credential rotation',
      'Account lockout policies after failed login attempts',
      'CAPTCHA for public-facing authentication',
    ],
    commonControls: [
      'Authentication',
      'Credential Management',
      'Access Control',
      'MFA Implementation',
      'Session Management',
    ],
  },
  {
    category: 'Tampering',
    shortDescription: 'Data and Code Modification',
    definition:
      'Tampering refers to the unauthorized modification or manipulation of data, code, or system configurations. An attacker alters information to achieve malicious goals such as fraud, privilege escalation, or denial of service.',
    examples: [
      'SQL Injection attacks modifying database records',
      'Modifying data in transit without encryption (Man-in-the-Middle)',
      'Unauthorized configuration changes creating backdoors',
      'Code injection attacks (XSS, RCE)',
      'DLL hijacking and code substitution',
      'Unencrypted backup files being altered',
      'Modifying log files to hide attack evidence',
    ],
    mitigations: [
      'Use parameterized queries and prepared statements',
      'Implement input validation and output encoding',
      'Deploy Web Application Firewall (WAF)',
      'Use TLS/SSL encryption for data in transit',
      'Implement digital signatures for critical data',
      'Use HTTPS with security headers (HSTS, CSP, X-Frame-Options)',
      'Code review and static code analysis',
      'Deploy intrusion detection/prevention systems (IDS/IPS)',
      'Implement code signing for executables',
      'Regular security testing and penetration testing',
    ],
    commonControls: [
      'Encryption in Transit',
      'Input Validation',
      'Code Review',
      'Digital Signatures',
      'Integrity Checking',
      'WAF',
    ],
  },
  {
    category: 'Repudiation',
    shortDescription: 'Denial of Actions',
    definition:
      'Repudiation occurs when a user denies having performed an action, and you have no way to prove they did. This threatens the ability to audit and hold users accountable for their actions, which is critical for compliance and forensics.',
    examples: [
      'Users claiming they did not perform transactions they actually made',
      'Lack of audit trails for critical operations',
      'Deleted or insufficient logs preventing accountability',
      'No non-repudiation mechanism for signed documents',
      'Unclear transaction timestamps',
      'Modified or incomplete activity logs',
    ],
    mitigations: [
      'Implement comprehensive audit logging for all critical actions',
      'Use centralized log management systems',
      'Implement digital signatures and timestamps',
      'Use message authentication codes (MAC) and HMAC',
      'Deploy immutable logs (WORM - Write Once Read Many)',
      'Implement log protection and tamper-evident mechanisms',
      'Regular log review and monitoring',
      'Ensure logs include user identity, timestamp, and action details',
      'Archive logs with proper retention policies',
      'Deploy Security Information and Event Management (SIEM)',
    ],
    commonControls: [
      'Audit Logging',
      'Non-Repudiation',
      'Digital Signatures',
      'Centralized Logging',
      'Log Protection',
      'SIEM',
    ],
  },
  {
    category: 'Information Disclosure',
    shortDescription: 'Unauthorized Access to Data',
    definition:
      'Information Disclosure is the exposure of sensitive or confidential data to unauthorized parties. This can happen through various vectors including poor access controls, unencrypted storage/transmission, or improper handling of sensitive information.',
    examples: [
      'Unencrypted database containing sensitive customer data',
      'Hardcoded API keys or credentials in source code',
      'Verbose error messages revealing system information',
      'Unprotected backup files containing sensitive data',
      'Unencrypted data in transit',
      'Exposed database dump files',
      'Sensitive data in application logs',
      'Information leakage through metadata',
      'Unencrypted temporary files',
    ],
    mitigations: [
      'Implement encryption at rest (AES-256)',
      'Use TLS/SSL for all data in transit',
      'Implement strong access controls and RBAC',
      'Use secrets management systems for credentials',
      'Implement data classification and handling policies',
      'Use generic error messages for users',
      'Implement secure backup procedures with encryption',
      'Regular security scanning and vulnerability assessments',
      'Data masking and anonymization where applicable',
      'Implement proper logging without sensitive data exposure',
    ],
    commonControls: [
      'Encryption at Rest',
      'Encryption in Transit',
      'Access Control',
      'Data Classification',
      'Secrets Management',
      'Error Handling',
    ],
  },
  {
    category: 'Denial of Service',
    shortDescription: 'Service Unavailability',
    definition:
      'Denial of Service (DoS) attacks aim to make systems or services unavailable to legitimate users. This can be achieved through resource exhaustion, network flooding, or application-level attacks that consume system resources.',
    examples: [
      'DDoS attacks flooding the network with traffic',
      'Application crashes caused by malformed input',
      'Resource exhaustion (CPU, memory, disk space)',
      'Database query bombing',
      'Slowloris attacks maintaining connections',
      'Algorithm complexity attacks',
      'Logic bomb attacks',
      'Intentional service shutdown',
    ],
    mitigations: [
      'Implement DDoS mitigation services',
      'Deploy rate limiting and throttling',
      'Implement load balancing and auto-scaling',
      'Use Content Delivery Networks (CDN)',
      'Implement request timeouts',
      'Use queue-based systems for request processing',
      'Implement resource quotas and limits',
      'Monitor system resources and set alerts',
      'Input validation to prevent malformed requests',
      'Implement circuit breakers for fault tolerance',
    ],
    commonControls: [
      'Rate Limiting',
      'Load Balancing',
      'DDoS Protection',
      'Monitoring',
      'Auto-Scaling',
      'Input Validation',
    ],
  },
  {
    category: 'Elevation of Privilege',
    shortDescription: 'Unauthorized Privilege Gain',
    definition:
      'Elevation of Privilege occurs when an attacker gains higher-level permissions or access rights than they are entitled to have. This allows them to perform actions normally restricted to administrators or other privileged users.',
    examples: [
      'Exploiting unpatched vulnerabilities for privilege escalation',
      'Flawed RBAC implementation allowing unauthorized access',
      'Token or session manipulation to gain admin privileges',
      'Weak sudo/UAC controls',
      'Insecure configuration of cloud IAM policies',
      'Application running with unnecessary high privileges',
      'Unencrypted privilege escalation mechanisms',
      'Logic flaws in authorization checks',
    ],
    mitigations: [
      'Implement proper Role-Based Access Control (RBAC)',
      'Apply principle of least privilege',
      'Regular access reviews and cleanup',
      'Implement separation of duties',
      'Use privileged access management (PAM) solutions',
      'Implement attribute-based access control (ABAC)',
      'Regular patching and vulnerability management',
      'Code review focusing on authorization logic',
      'Implement secure delegation of privileges',
      'Monitor and audit privilege usage',
    ],
    commonControls: [
      'RBAC',
      'Access Control',
      'Least Privilege',
      'PAM',
      'Audit Logging',
      'Patch Management',
    ],
  },
];

export default function StrideDefinitionsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-900 shadow-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-500" />
              <h1 className="text-3xl font-bold text-white">STRIDE Framework</h1>
            </div>
            <Link href="/" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors">
              <ArrowLeft className="h-5 w-5" />
              Back to Threat Model
            </Link>
          </div>
          <p className="text-slate-300 mt-2">Understanding the STRIDE Security Threat Model</p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">What is STRIDE?</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            STRIDE is a threat modeling methodology developed by Microsoft. It provides a structured approach to identify and categorize security threats in systems and applications. STRIDE stands for six categories of threats:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
            {strideDefinitions.map((def) => (
              <div key={def.category} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="font-semibold text-blue-900">{def.category}</p>
                <p className="text-sm text-blue-700">{def.shortDescription}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Definitions */}
        <div className="space-y-8">
          {strideDefinitions.map((stride) => (
            <div key={stride.category} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-blue-600 px-8 py-6">
                <h2 className="text-2xl font-bold text-white">{stride.category}</h2>
                <p className="text-blue-100 mt-1">{stride.shortDescription}</p>
              </div>

              <div className="p-8">
                {/* Definition */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Definition</h3>
                  <p className="text-gray-700 leading-relaxed">{stride.definition}</p>
                </div>

                {/* Examples */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Common Examples</h3>
                  <ul className="space-y-2">
                    {stride.examples.map((example, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-700">
                        <span className="text-blue-600 font-bold mt-0.5">•</span>
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mitigations */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Mitigation Strategies</h3>
                  <ul className="space-y-2">
                    {stride.mitigations.map((mitigation, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-700">
                        <span className="text-green-600 font-bold mt-0.5">✓</span>
                        <span>{mitigation}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Controls */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Common Security Controls</h3>
                  <div className="flex flex-wrap gap-2">
                    {stride.commonControls.map((control, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
                      >
                        {control}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-12 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Using STRIDE in Threat Modeling</h2>
          <p className="text-gray-700 mb-4">
            When performing threat modeling using STRIDE, follow these steps:
          </p>
          <ol className="space-y-2 text-gray-700 list-decimal list-inside">
            <li>
              <strong>Decompose the system:</strong> Break down your system into components and data flows
            </li>
            <li>
              <strong>Identify threats:</strong> For each component, identify potential threats across all six STRIDE categories
            </li>
            <li>
              <strong>Rank threats:</strong> Prioritize threats by risk (impact × likelihood)
            </li>
            <li>
              <strong>Implement mitigations:</strong> Apply appropriate security controls and mitigation strategies
            </li>
            <li>
              <strong>Validate:</strong> Review the threat model and mitigation effectiveness regularly
            </li>
          </ol>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            Return to Threat Model Generator
          </Link>
        </div>
      </main>
    </div>
  );
}
