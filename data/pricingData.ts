import { HarvestUnit } from '../types';

// Approximate market prices per unit. 'heirloom' varieties often have a premium.
type PriceInfo = {
    standard: number;
    heirloom: number;
};

// Prices are in USD.
export const CROP_PRICING: Record<string, Partial<Record<HarvestUnit, PriceInfo>>> = {
    'Tomato': {
        'lb': { standard: 2.50, heirloom: 4.50 },
        'item': { standard: 0.75, heirloom: 1.50 },
    },
    'Lettuce': {
        'lb': { standard: 3.00, heirloom: 4.00 },
        'item': { standard: 1.50, heirloom: 2.50 }, // per head
    },
    'Carrot': {
        'lb': { standard: 1.50, heirloom: 2.50 },
    },
    'Cucumber': {
        'item': { standard: 1.00, heirloom: 1.75 },
        'lb': { standard: 1.20, heirloom: 2.00 },
    },
    'Bell Pepper': {
        'item': { standard: 1.25, heirloom: 2.00 },
        'lb': { standard: 2.00, heirloom: 3.50 },
    },
    'Zucchini': {
        'item': { standard: 0.80, heirloom: 1.25 },
        'lb': { standard: 1.50, heirloom: 2.25 },
    },
    'Radish': {
        'lb': { standard: 2.00, heirloom: 3.00 }, // per bunch usually
    },
    'Bush Bean': {
        'lb': { standard: 3.50, heirloom: 4.50 },
    },
    'Kale': {
        'lb': { standard: 3.00, heirloom: 4.00 },
    },
    'Spinach': {
        'lb': { standard: 4.00, heirloom: 5.00 },
    },
    'Onion': {
        'lb': { standard: 1.20, heirloom: 2.00 },
    },
    'Garlic': {
        'item': { standard: 0.75, heirloom: 1.25 }, // per head
        'lb': { standard: 6.00, heirloom: 8.00 },
    },
    'Potato': {
        'lb': { standard: 1.00, heirloom: 2.50 },
    },
    'Beet': {
        'lb': { standard: 2.50, heirloom: 3.50 },
    },
    'Broccoli': {
        'lb': { standard: 2.50, heirloom: 3.50 },
        'item': { standard: 2.00, heirloom: 3.00 }, // per head
    },
    'Cabbage': {
        'lb': { standard: 0.80, heirloom: 1.50 },
    },
    'Sweet Corn': {
        'item': { standard: 0.75, heirloom: 1.25 }, // per ear
    },
    'Pumpkin': {
        'lb': { standard: 0.50, heirloom: 1.00 },
        'item': { standard: 5.00, heirloom: 8.00 },
    },
    'Strawberry': {
        'lb': { standard: 5.00, heirloom: 7.00 },
    },
    'Basil': {
        'oz': { standard: 2.00, heirloom: 2.50 },
    }
};
