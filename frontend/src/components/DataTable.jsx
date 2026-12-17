import React from "react";

export default function DataTable({
  columns,
  rows,
  rowKey = (row, index) => row.id ?? index,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "",
  emptyAction = null,
}) {
  if (loading) {
    return (
      <div className="table-state">
        <div className="spinner" aria-hidden="true" />
        <span>Loading records...</span>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">{emptyTitle}</p>
        {emptyDescription && (
          <p className="empty-state__desc">{emptyDescription}</p>
        )}
        {emptyAction && <div className="empty-state__action">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row, index)}>
              {columns.map((col) => (
                <td key={col.key} className={col.cellClassName || ""}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
