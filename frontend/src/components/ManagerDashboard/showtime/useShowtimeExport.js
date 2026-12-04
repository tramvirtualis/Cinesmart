import { formatDateLocal } from './showtimeUtils';
import ExcelJS from 'exceljs';

export default function useShowtimeExport({ dateColumns, showtimes, showNotification }) {
  const getExportRangeLabel = () => {
    if (!dateColumns || !dateColumns.length) {
      return new Date().toISOString().split('T')[0];
    }
    const start = formatDateLocal(dateColumns[0]);
    const end = formatDateLocal(dateColumns[dateColumns.length - 1]);
    return `${start}_${end}`;
  };

  const handleExportToExcel = async () => {
    if (!showtimes.length) {
      showNotification('Không có lịch chiếu để xuất', 'error');
      return;
    }

    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Lịch chiếu');

      // Define columns with appropriate widths
      worksheet.columns = [
        { header: '#', key: 'index', width: 6 },
        { header: 'Ngày', key: 'date', width: 11 },
        { header: 'Giờ bắt đầu', key: 'startTime', width: 13 },
        { header: 'Giờ kết thúc', key: 'endTime', width: 13 },
        { header: 'Phim', key: 'movieTitle', width: 25 },
        { header: 'Phòng chiếu', key: 'roomName', width: 13 },
        { header: 'Định dạng', key: 'format', width: 11 },
        { header: 'Ngôn ngữ', key: 'language', width: 12 }
      ];

      // Style header row
      worksheet.getRow(1).font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' }
      };
      worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
      worksheet.getRow(1).height = 20;

      // Add data rows
      showtimes.forEach((st, index) => {
        const row = worksheet.addRow({
          index: index + 1,
          date: st.date,
          startTime: st.startTime,
          endTime: st.endTime,
          movieTitle: st.movieTitle || '',
          roomName: st.roomName || '',
          format: st.format || '',
          language: st.language || ''
        });

        // Style data rows
        row.alignment = { vertical: 'middle', horizontal: 'left' };
        row.height = 18;

        // Alternate row colors for better readability
        if (index % 2 === 0) {
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF2F2F2' }
          };
        }

        // Center align for index, date, and times
        row.getCell('index').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('date').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('startTime').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('endTime').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('format').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('language').alignment = { vertical: 'middle', horizontal: 'center' };
      });

      // Add borders to all cells
      worksheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFD0D0D0' } },
            left: { style: 'thin', color: { argb: 'FFD0D0D0' } },
            bottom: { style: 'thin', color: { argb: 'FFD0D0D0' } },
            right: { style: 'thin', color: { argb: 'FFD0D0D0' } }
          };
        });
      });

      // Freeze header row
      worksheet.views = [{ state: 'frozen', ySplit: 1 }];

      // Generate buffer and download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `showtimes_${getExportRangeLabel()}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);

      showNotification('Xuất file Excel thành công', 'success');
    } catch {
      showNotification('Có lỗi xảy ra khi xuất file Excel', 'error');
    }
  };

  return {
    handleExportToExcel,
  };
}
