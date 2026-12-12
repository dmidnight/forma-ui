'use client'

import { useState } from 'react'
import { Button } from '@ui-sdk/react/button'
import { Input } from '@ui-sdk/react/input'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Table, type TableProps } from './table'
import './display.css'

export type DataTableProps = Omit<TableProps, 'sort' | 'onSort'> & { pageSize?: number }

export function DataTable({ label, rows, columns, pageSize = 10, className = '' }: DataTableProps) {
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState<TableProps['sort']>()
  const [page, setPage] = useState(0)
  const query = filter.trim().toLowerCase()
  const matches = rows.filter((row) => row.some((cell) => String(cell).toLowerCase().includes(query)))
  if (sort) {
    const { column, direction } = sort
    const order = direction === 'ascending' ? 1 : -1
    matches.sort((a, b) => {
      const left = a[column],
        right = b[column]
      if (typeof left === 'number' && typeof right === 'number') return (left - right) * order
      return (
        String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' }) * order
      )
    })
  }
  const limit = Math.max(1, Math.floor(pageSize))
  const pages = Math.max(1, Math.ceil(matches.length / limit))
  const current = Math.min(page, pages - 1)
  const offset = current * limit

  function changeSort(column: number) {
    const reverse = sort?.column === column && sort.direction === 'ascending'
    setSort({ column, direction: reverse ? 'descending' : 'ascending' })
    setPage(0)
  }

  return (
    <div className={`fm-d-grid ${className}`}>
      <div className="fm-well fm-d-filter">
        <Search size={14} aria-hidden="true" />
        <Input
          type="search"
          placeholder={`Filter ${label}`}
          aria-label={`Filter ${label}`}
          value={filter}
          onValueChange={(value) => {
            setFilter(value)
            setPage(0)
          }}
        />
      </div>
      <Table
        label={label}
        columns={columns}
        rows={matches.slice(offset, offset + limit)}
        sort={sort}
        onSort={changeSort}
      />
      {rows.length > limit && (
        <div className="fm-d-pages">
          <span role="status">
            {matches.length} rows · {current + 1} / {pages}
          </span>
          <Button
            aria-label={`Previous page of ${label}`}
            className="fm-key"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeft size={14} />
          </Button>
          <Button
            aria-label={`Next page of ${label}`}
            className="fm-key"
            disabled={current + 1 >= pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRight size={14} />
          </Button>
        </div>
      )}
    </div>
  )
}
