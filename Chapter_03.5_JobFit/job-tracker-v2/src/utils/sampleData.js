import { splitLocations } from '../db/index.js'

function daysAgo(n, hours = 10) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(hours, 0, 0, 0)
  return d.toISOString()
}

function build(spec) {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    company: spec.company,
    role: spec.role,
    url: spec.url || '',
    source: spec.source || 'LinkedIn',
    location: spec.location || '',
    locations: splitLocations(spec.location || ''),
    workMode: spec.workMode || 'Not specified',
    salary: spec.salary || '',
    currency: spec.currency || '₹',
    resume: spec.resume || '',
    dateSaved: spec.dateSaved || now,
    dateApplied: spec.dateApplied || '',
    description: spec.description || '',
    notes: spec.notes || '',
    priority: spec.priority || 'Medium',
    fitScore: spec.fitScore || 0,
    status: spec.status || 'Wishlist',
    outcome: spec.outcome || '',
    statusAtClose: spec.statusAtClose || '',
    stageEnteredAt: spec.stageEnteredAt || spec.dateSaved || now,
    updatedAt: now,
    archived: false,
    archivedAt: '',
    nextAction: spec.nextAction || '',
    nextActionDue: spec.nextActionDue || '',
    checklist: spec.checklist || {},
    offer: spec.offer || null,
    rejection: spec.rejection || null
  }
}

export function sampleJobs() {
  return [
    build({
      company: 'Northwind Labs',
      role: 'Senior SDET',
      url: 'https://example.com/northwind/sdet',
      source: 'Referral',
      location: 'Bengaluru, Pune, Hyderabad',
      workMode: 'Hybrid',
      salary: '28-36 LPA',
      resume: 'QA_Senior_2026.pdf',
      priority: 'High',
      fitScore: 5,
      status: 'Interview',
      dateSaved: daysAgo(24),
      dateApplied: daysAgo(21),
      stageEnteredAt: daysAgo(6),
      nextAction: 'Send thank-you to Priya',
      nextActionDue: daysAgo(1),
      checklist: { resumeTailored: true, coverLetterSent: true, referralRequested: true, followUpSent: true },
      notes: 'Two rounds done, system design next week.'
    }),
    build({
      company: 'Brightline Health',
      role: 'QA Lead',
      url: 'https://example.com/brightline/qa-lead',
      source: 'LinkedIn',
      location: 'Remote (India)',
      workMode: 'Remote',
      salary: '30-40 LPA',
      resume: 'QA_Lead_2026.pdf',
      priority: 'High',
      fitScore: 5,
      status: 'Offer',
      dateSaved: daysAgo(38),
      dateApplied: daysAgo(35),
      stageEnteredAt: daysAgo(3),
      checklist: { resumeTailored: true, coverLetterSent: true, referralRequested: true, followUpSent: true, thankYouSent: true },
      offer: {
        base: '34 LPA',
        bonus: '10%',
        equity: '0.05%',
        benefits: 'Health, 25d leave',
        joiningDate: '2027-01-15',
        decisionDeadline: '2026-12-20',
        inWriting: true,
        negotiationNotes: 'Asked for 38 LPA base; recruiter checking.',
        scores: { compensation: 5, growth: 4, flexibility: 5, team: 4, stability: 4 }
      }
    }),
    build({
      company: 'Cobalt Systems',
      role: 'Automation Engineer',
      source: 'Job board',
      location: 'Remote, London',
      workMode: 'Remote',
      salary: '£55,000-65,000',
      currency: '£',
      resume: 'QA_Senior_2026.pdf',
      priority: 'Medium',
      fitScore: 4,
      status: 'Screening',
      dateSaved: daysAgo(12),
      dateApplied: daysAgo(9),
      stageEnteredAt: daysAgo(4),
      nextAction: 'Reply with availability',
      nextActionDue: daysAgo(0)
    }),
    build({
      company: 'Vertex Retail',
      role: 'Test Analyst',
      source: 'Company site',
      location: 'Chennai',
      workMode: 'Onsite',
      salary: '8-11 LPA',
      priority: 'Low',
      fitScore: 2,
      status: 'Applied',
      dateSaved: daysAgo(20),
      dateApplied: daysAgo(19),
      stageEnteredAt: daysAgo(19)
    }),
    build({
      company: 'Kite Mobility',
      role: 'QA Engineer',
      source: 'Recruiter',
      location: 'Bengaluru / Remote',
      workMode: 'Hybrid',
      salary: '16-22 LPA',
      resume: 'QA_Mid_2025.pdf',
      priority: 'Medium',
      fitScore: 3,
      status: 'Applied',
      dateSaved: daysAgo(30),
      dateApplied: daysAgo(28),
      stageEnteredAt: daysAgo(28)
    }),
    build({
      company: 'Helios Fintech',
      role: 'Senior QA',
      source: 'LinkedIn',
      location: 'Mumbai',
      workMode: 'Hybrid',
      salary: '22-28 LPA',
      priority: 'High',
      fitScore: 4,
      status: 'Wishlist',
      dateSaved: daysAgo(2),
      notes: 'Referral from Anil — ask before applying.'
    }),
    build({
      company: 'Orchard Cloud',
      role: 'SDET II',
      source: 'Referral',
      location: 'Pune; Remote (India)',
      workMode: 'Remote',
      salary: '20-26 LPA',
      resume: 'QA_Senior_2026.pdf',
      priority: 'Medium',
      fitScore: 4,
      status: 'Closed',
      outcome: 'Rejected',
      statusAtClose: 'Interview',
      dateSaved: daysAgo(45),
      dateApplied: daysAgo(43),
      stageEnteredAt: daysAgo(10),
      rejection: {
        stageReached: 'Technical round 2',
        feedback: 'Wanted stronger distributed-systems testing depth.',
        lesson: 'Brush up on consistency testing and chaos experiments.',
        asked: true
      }
    }),
    build({
      company: 'Granite Media',
      role: 'QA Automation',
      source: 'Job board',
      location: 'Remote',
      workMode: 'Remote',
      salary: '14-18 LPA',
      priority: 'Low',
      fitScore: 3,
      status: 'Closed',
      outcome: 'Ghosted',
      statusAtClose: 'Applied',
      dateSaved: daysAgo(60),
      dateApplied: daysAgo(58),
      stageEnteredAt: daysAgo(37)
    })
  ]
}
