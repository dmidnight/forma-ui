'use client'

import { Button } from '@ui-sdk/react/button'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import './display.css'

export type TableProps = {
  label: string
  columns: readonly string[]
  rows: readonly (readonly (string | number)[])[]
  className?: string
  sort?: { column: number; direction: 'ascending' | 'descending' }
  onSort?: (column: number) => void
}

export function Table({ label, columns, rows, className = '', sort, onSort }: TableProps) {
  return (
    <div className={`fm-panel fm-d-table ${className}`}>
      <table aria-label={label}>
        <thead>
          <tr>
            {columns.map((title, index) => {
              const direction = sort?.column === index ? sort.direction : undefined
              const Icon =
                direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowUpDown
              return (
                <th key={title} scope="col" aria-sort={direction}>
                  {onSort ? (
                    <Button aria-label={`Sort ${label} by ${title}`} onClick={() => onSort(index)}>
                      {title}
                      <Icon size={12} aria-hidden="true" />
                    </Button>
                  ) : (
                    title
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((column, cell) => (
                <td key={column}>{row[cell]}</td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={columns.length}>No matching rows</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
