import { useState } from "react";
import { paginate } from "../utils/collections";
export function useTableState<T>(
  rows: T[],
  matches: (row: T, text: string) => boolean,
  filter: (row: T) => boolean = () => true,
) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const filtered = rows.filter((row) => matches(row, search) && filter(row));
  const result = paginate(filtered, page, pageSize);
  return {
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },
    setPage,
    pageSize,
    setPageSize: (value: number) => {
      setPageSize(value);
      setPage(1);
    },
    ...result,
  };
}
