const ExcelJS = require('exceljs');

async function createModel() {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Variance Tracker');

    // Headers
    sheet.columns = [
        { header: 'Store ID', key: 'id', width: 15 },
        { header: 'Location', key: 'loc', width: 20 },
        { header: 'Daily Orders', key: 'orders', width: 15 },
        { header: 'Milk Input (L)', key: 'input', width: 15 },
        { header: 'Theoretical (L)', key: 'theoretical', width: 15 },
        { header: 'Variance (%)', key: 'var', width: 15 },
        { header: 'Status', key: 'status', width: 15 }
    ];

    // Dummy Data
    const locations = ['Andheri East', 'Powai', 'Bandra West', 'Lower Parel', 'Juhu'];
    
    for (let i = 1; i <= 20; i++) {
        const orders = Math.floor(Math.random() * 500) + 200;
        const cups = orders * 1.2; // approx cups
        const theoretical = (cups * 0.15).toFixed(1);
        // Simulate wastage in some stores
        const wastage = (Math.random() > 0.7) ? (Math.random() * 0.2) : (Math.random() * 0.05);
        const input = (theoretical * (1 + wastage)).toFixed(1);
        
        const variance = (((input - theoretical) / theoretical) * 100).toFixed(1);
        let status = 'OPTIMAL 🟢';
        if (Math.abs(variance) > 10) status = 'CRITICAL 🔴';
        else if (Math.abs(variance) > 5) status = 'WARNING 🟡';

        sheet.addRow({
            id: `MUM-DS-${String(i).padStart(3, '0')}`,
            loc: locations[i % locations.length],
            orders: orders,
            input: Number(input),
            theoretical: Number(theoretical),
            var: Number(variance),
            status: status
        });
    }

    // Styling
    sheet.getRow(1).font = { bold: true };
    
    // Conditional Formatting (Manual simulation via cell styles)
    sheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
            const statusCell = row.getCell('status');
            if (statusCell.value.includes('CRITICAL')) {
                statusCell.font = { color: { argb: 'FFFF0000' }, bold: true };
            }
        }
    });

    await workbook.xlsx.writeFile('Zepto_Cafe_Variance_Model.xlsx');
    console.log("Excel model created: Zepto_Cafe_Variance_Model.xlsx");
}

createModel();
