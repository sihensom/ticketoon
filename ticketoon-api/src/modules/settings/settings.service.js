const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const SETTING_KEYS = ['qris_image', 'rekening_number', 'rekening_name', 'rekening_bank'];

const getAllSettings = async () => {
    const settings = await prisma.setting.findMany();
    
    const result = {};
    for (const key of SETTING_KEYS) {
        const found = settings.find(s => s.key === key);
        result[key] = found ? found.value : '';
    }
    
    return result;
};

const updateSettings = async (data) => {
    const updates = [];
    
    for (const key of SETTING_KEYS) {
        if (data[key] !== undefined) {
            updates.push(
                prisma.setting.upsert({
                    where: { key },
                    update: { value: data[key] },
                    create: { key, value: data[key] },
                })
            );
        }
    }
    
    if (updates.length === 0) {
        throw { statusCode: 400, message: 'No valid settings to update' };
    }
    
    await prisma.$transaction(updates);
    return await getAllSettings();
};

module.exports = { getAllSettings, updateSettings };
