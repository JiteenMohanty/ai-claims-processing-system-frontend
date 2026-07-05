import { useCallback, useState } from 'react';
import { DEFAULT_PAGE_SIZE } from '@constants/index';

export interface PaginationState {
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  resetPage: () => void;
}

/**
 * Manages page and pageSize state for paginated data tables.
 * `page` is zero-based to match Spring Data's `Pageable` convention.
 */
export function usePagination(defaultPageSize: number = DEFAULT_PAGE_SIZE): PaginationState {
  const [page, setPageState] = useState(0);
  const [pageSize, setPageSizeState] = useState(defaultPageSize);

  const setPage = useCallback((newPage: number) => {
    setPageState(newPage);
  }, []);

  const setPageSize = useCallback((newPageSize: number) => {
    setPageSizeState(newPageSize);
    // Reset to first page when page size changes
    setPageState(0);
  }, []);

  const resetPage = useCallback(() => {
    setPageState(0);
  }, []);

  return { page, pageSize, setPage, setPageSize, resetPage };
}
