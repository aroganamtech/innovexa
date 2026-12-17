import xlsx from '../erp-backend/node_modules/xlsx/xlsx.js';
import { connectDB, disconnectDB } from '../erp-backend/src/config/db.js';
import { Company, CompanyContact, TokenSequence } from '../erp-backend/src/models/index.js';
import { extractPhoneNumbers, normalizeCompanyName, normalizePhone } from '../erp-backend/src/utils/normalize.js';

const DEFAULT_XLSX =
  'C:/Users/Naveen S/.gemini/antigravity/brain/fc8d6ab5-f459-42bd-9fa5-27d6fe2badb9/.user_uploaded/media_1795077431377_31a282e1.xlsx';
const filePath = process.argv[2] || DEFAULT_XLSX;

async function run() {
  await connectDB();

  console.log(`Reading Excel file: ${filePath}`);
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  await CompanyContact.deleteMany({});
  await Company.deleteMany({});
  await TokenSequence.deleteMany({ key: 'CODE-DATA' });

  let count = 0;
  for (let i = 3; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[1] || String(row[1]).trim() === '') continue;

    count++;
    const name = String(row[1]).trim();
    const address = row[2] ? String(row[2]).trim() : '';
    const email = row[3] ? String(row[3]).trim().toLowerCase() : '';
    const rawMobile = row[4];
    const lineOfActivity = row[5] ? String(row[5]).trim() : '';

    const phones = extractPhoneNumbers(rawMobile);
    const primaryPhone = phones[0] ? String(phones[0]).replace(/[^0-9+]/g, '') : '';
    const secondaryPhone = phones[1] ? String(phones[1]).replace(/[^0-9+]/g, '') : '';
    const whatsappNumber = phones[2] ? String(phones[2]).replace(/[^0-9+]/g, '') : '';

    const dataCode = `DB-${String(count).padStart(4, '0')}`;
    const normalizedName = normalizeCompanyName(name);
    const normalizedPhone = normalizePhone(primaryPhone);

    const company = await Company.create({
      dataCode,
      name,
      normalizedName,
      industry: lineOfActivity.slice(0, 100),
      description: lineOfActivity,
      primaryPhone,
      normalizedPhone,
      secondaryPhone,
      whatsappNumber,
      email,
      address,
      dataSource: 'BULK_UPLOAD',
      currentStatus: 'NEW',
    });

    await CompanyContact.create({
      companyId: company._id,
      name,
      phone: primaryPhone,
      whatsapp: whatsappNumber,
      email,
      isPrimary: true,
    });
  }

  await TokenSequence.findOneAndUpdate(
    { key: 'CODE-DATA' },
    { $set: { lastSerial: count } },
    { upsert: true, new: true }
  );

  console.log(`Successfully imported ${count} records with data codes DB-0001 to DB-${String(count).padStart(4, '0')} into MongoDB.`);
  await disconnectDB();
}

run().catch(async (err) => {
  console.error('Import failed:', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
