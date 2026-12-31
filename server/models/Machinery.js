import mongoose from 'mongoose';

const specSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
    pct: { type: Number, default: 80 }
  },
  { _id: false }
);

const machinerySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true },
    category: { type: String, default: 'Earthmoving' },
    modes: { type: [String], default: ['rent', 'buy'] },
    availability: { type: String, default: 'Available Today' },
    condition: { type: String, default: 'Certified Fleet Unit' },
    image: { type: String, required: true },
    rentDailyLKR: { type: Number, default: 0 },
    rentMonthlyLKR: { type: Number, default: 0 },
    buyPriceLKR: { type: Number, default: 0 },
    specs: { type: [specSchema], default: [] },
    details: {
      weight: { type: String, default: '' },
      power: { type: String, default: '' },
      capacity: { type: String, default: '' },
      fuel: { type: String, default: 'Diesel' },
      operatorIncluded: { type: String, default: 'Optional (+LKR 8,500/day)' }
    }
  },
  { timestamps: true }
);

export default mongoose.models.Machinery || mongoose.model('Machinery', machinerySchema);
