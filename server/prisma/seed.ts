import { prisma } from '../src/utils/prisma.js';

async function main() {
  const vscript = await prisma.callScript.upsert({
    where: { id: 'seed-script-vit' },
    create: {
      id: 'seed-script-vit',
      title: 'Vitam College Admission Follow-up',
      language: 'en-US',
      voice: 'Polly.Joanna',
      content:
        'Hello {{name}}, this is an automated call from Vitam College admissions. We are following up on your inquiry. Do you have any questions about programs or application deadlines?',
      active: true,
    },
    update: {},
  });
  const contact = await prisma.contact.upsert({
    where: { phone: '+911234567890' },
    update: {},
    create: {
      name: 'Asha Sharma',
      phone: '+911234567890',
      email: 'asha@example.com',
      language: 'en-IN',
      timezone: 'Asia/Kolkata',
      kind: 'STUDENT',
      consentCall: true,
      consentSms: true,
      consentEmail: true,
    },
  });
  console.log({ vscript, contact });
}

main().finally(() => prisma.$disconnect());
