const date = new Date();
const year = date.getFullYear();
const month = String(date.getMonth() + 1).padStart(2, '0');
const day = String(date.getDate()).padStart(2, '0');

const generateOrderCode = (lastOrderCode) => {
    const prefix = `TKT-${year}${month}${day}-`;

    let newSequence = 1;
    if (lastOrderCode && lastOrderCode.startsWith(prefix)) {
        const lastSequence = parseInt(lastOrderCode.split('-')[2]);
        newSequence = lastSequence + 1;
    }

    return `${prefix}${String(newSequence).padStart(4, '0')}`;
};

module.exports = generateOrderCode;
