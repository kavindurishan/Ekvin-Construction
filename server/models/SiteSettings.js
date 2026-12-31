import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    whatsappNumber: { type: String, default: '94778904422' },
    whatsappDisplay: { type: String, default: '+94 77 890 4422' },
    hotline: { type: String, default: '+94 11 245 8890' },
    email: { type: String, default: 'ekvinconstruction@gmail.com' },
    address: { type: String, default: 'No. 280, Monaragala Road, Badalkumbura' },
    hqShort: { type: String, default: 'Badalkumbura, Sri Lanka · Est. 2015' },
    cidaBadge: { type: String, default: 'CIDA CS2 · ISO 9001:2015 · SRI LANKA' },
    cidaReg: { type: String, default: 'CIDA Reg No: CS2-8840 · ISO 9001:2015' },
    transportNote: { type: String, default: 'Low-Bed Transport Arranged from Badalkumbura' },
    companyProfileUrl: { type: String, default: '' },
    companyProfileName: { type: String, default: 'Ekvin-Construction-Company-Profile.pdf' },
    facebookUrl: { type: String, default: '' },
    tiktokUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    instagramUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
