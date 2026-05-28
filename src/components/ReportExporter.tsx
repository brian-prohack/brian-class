"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download, FileSpreadsheet, FileIcon } from "lucide-react";

export default function ReportExporter({ 
  studentsData, 
  totalAssignments 
}: { 
  studentsData: any[], 
  totalAssignments: number 
}) {
  const [isExporting, setIsExporting] = useState(false);

  // Helper to group and map data
  const getGroupedData = () => {
    const grouped: Record<string, any[]> = {};
    
    studentsData.forEach(student => {
      const roomName = student.classroom?.name || "ไม่มีห้อง";
      if (!grouped[roomName]) {
        grouped[roomName] = [];
      }
      
      const present = student.attendances.filter((a: any) => a.status === "PRESENT").length;
      const late = student.attendances.filter((a: any) => a.status === "LATE").length;
      const absent = student.attendances.filter((a: any) => a.status === "ABSENT").length;
      const sick = student.attendances.filter((a: any) => a.status === "SICK").length;
      const leave = student.attendances.filter((a: any) => a.status === "LEAVE").length;

      const submittedOrLate = student.submissions.filter((s: any) => s.status === "SUBMITTED" || s.status === "LATE").length;
      const pendingWorks = Math.max(0, totalAssignments - submittedOrLate);
      const totalScore = student.submissions.reduce((sum: number, sub: any) => sum + (sub.score || 0), 0);

      grouped[roomName].push({
        'รหัสนักเรียน': student.username,
        'ชื่อ-นามสกุล': student.name,
        'มาเรียน': present,
        'ขาดเรียน': absent,
        'ลาป่วย': sick,
        'ลากิจ': leave,
        'มาสาย': late,
        'งานที่ค้าง': pendingWorks,
        'คะแนนรวม': totalScore
      });
    });

    return grouped;
  };

  const exportExcel = () => {
    setIsExporting(true);
    try {
      const wb = XLSX.utils.book_new();
      const groupedData = getGroupedData();

      Object.keys(groupedData).forEach(roomName => {
        // Sanitize sheet name (max 31 chars, no special chars)
        const safeSheetName = roomName.substring(0, 31).replace(/[\\/*?:\[\]]/g, '');
        const ws = XLSX.utils.json_to_sheet(groupedData[roomName]);
        XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
      });

      if (Object.keys(groupedData).length === 0) {
        // Fallback empty sheet if no students
        const ws = XLSX.utils.json_to_sheet([]);
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      }

      XLSX.writeFile(wb, "Student_Report_by_Classroom.xlsx");
    } catch (e) {
      alert("Error exporting Excel");
      console.error(e);
    } finally {
      setIsExporting(false);
    }
  };

  const exportPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const groupedData = getGroupedData();
      
      let isFirstPage = true;

      Object.keys(groupedData).forEach(roomName => {
        if (!isFirstPage) {
          doc.addPage();
        }
        isFirstPage = false;

        doc.setFontSize(16);
        // Using basic ASCII for Thai fonts in jsPDF is problematic without a custom VFS font.
        // But we output the data anyway. In real world, jsPDF needs a Thai font added.
        doc.text(`Report: ${roomName}`, 14, 22);

        const roomStudents = groupedData[roomName];
        
        const headers = [["Student ID", "Name", "Present", "Absent", "Sick", "Leave", "Late", "Pending", "Score"]];
        const rows = roomStudents.map(r => [
          r['รหัสนักเรียน'], 
          r['ชื่อ-นามสกุล'], 
          r['มาเรียน'], 
          r['ขาดเรียน'], 
          r['ลาป่วย'], 
          r['ลากิจ'], 
          r['มาสาย'], 
          r['งานที่ค้าง'],
          r['คะแนนรวม']
        ]);

        autoTable(doc, {
          startY: 30,
          head: headers,
          body: rows,
          styles: { font: "helvetica" } // Thai chars might not render correctly without custom font, but it maintains structure.
        });
      });

      if (Object.keys(groupedData).length === 0) {
        doc.text("No data available", 14, 22);
      }

      doc.save("Student_Report_by_Classroom.pdf");
    } catch (e) {
      console.error(e);
      alert("Error exporting PDF");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
      <button 
        className="btn btn-primary" 
        onClick={exportExcel} 
        disabled={isExporting}
        style={{ display: 'inline-flex', gap: '0.5rem', backgroundColor: '#10B981' }}
      >
        <FileSpreadsheet size={20} /> Excel
      </button>
      <button 
        className="btn btn-primary" 
        onClick={exportPDF} 
        disabled={isExporting}
        style={{ display: 'inline-flex', gap: '0.5rem', backgroundColor: '#EF4444' }}
      >
        <FileIcon size={20} /> PDF
      </button>
    </div>
  );
}
