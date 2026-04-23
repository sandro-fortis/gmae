import { useState, useEffect } from "react";
import { loadCsv, CsvRow } from "../data/loadData";

interface DataEditorOverlayProps {
  onClose: () => void;
}

export default function DataEditorOverlay({ onClose }: DataEditorOverlayProps) {
  const [selectedFile, setSelectedFile] = useState("config.csv");
  const [data, setData] = useState<CsvRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);

  useEffect(() => {
    loadCsv(selectedFile)
      .then((rows) => {
        setData(rows);
        if (rows.length > 0) {
          setColumns(Object.keys(rows[0]));
        }
      })
      .catch(console.error);
  }, [selectedFile]);

  const copyAsCsv = () => {
    const header = columns.join(",");
    const rows = data.map((row) => columns.map((col) => row[col] || "").join(","));
    const csv = [header, ...rows].join("\n");
    navigator.clipboard.writeText(csv);
    alert("Copied CSV to clipboard!");
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="ui-panel max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold ink-strong">Data Editor</h2>
          <button className="ui-button" onClick={onClose}>Close</button>
        </div>

        <div className="mb-4">
          <label className="text-sm ink-soft mb-2 block">Select CSV file:</label>
          <select
            className="ui-button w-full"
            value={selectedFile}
            onChange={(e) => setSelectedFile(e.target.value)}
          >
            <option value="config.csv">config.csv</option>
            <option value="creatures.csv">creatures.csv</option>
          </select>
        </div>

        <div className="flex-1 overflow-auto mb-4">
          <table className="w-full text-xs">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-2 py-1 text-left font-semibold ink-strong border-b">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col} className="px-2 py-1 ink-soft">
                      {row[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-2">
          <button className="ui-button" onClick={copyAsCsv}>
            📋 Copy CSV
          </button>
          <p className="text-xs ink-soft flex items-center">
            Read-only for now. Copy CSV, edit externally, then paste into your CSV file.
          </p>
        </div>
      </div>
    </div>
  );
}
