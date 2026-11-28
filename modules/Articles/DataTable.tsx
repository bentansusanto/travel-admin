"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TablePagination } from "@/components/ui/table-pagination";
import {
  ArticleCategory,
  ArticleItem,
  useDeleteArticleMutation,
} from "@/store/services/article.service";
import {
  IconCheck,
  IconChevronDown,
  IconColumns,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconExternalLink,
  IconFilter,
  IconNews,
  IconPhoto,
  IconPlus,
  IconSearch,
  IconSparkles,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Loader2 } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { getArticlePreviewUrl } from "@/lib/utils";

interface ArticlesDataTableProps {
  data: ArticleItem[];
  categories?: ArticleCategory[];
  onOpenCreate?: () => void;
}

export default function ArticlesDataTable({
  data,
  categories = [],
  onOpenCreate,
}: ArticlesDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  // Alert Dialog delete state
  const [itemToDelete, setItemToDelete] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteArticle] = useDeleteArticleMutation();

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      setIsDeleting(true);
      await deleteArticle(itemToDelete.id).unwrap();
      toast.success(`Article "${itemToDelete.title}" deleted successfully`);
      setItemToDelete(null);
    } catch (err: any) {
      toast.error(`Failed to delete article: ${err?.data?.message || "Unknown error"}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<ArticleItem>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "thumbnail",
        header: "Visual",
        enableSorting: false,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="group relative flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100 shadow-2xs">
              {item.thumbnail ? (
                <img
                  src={item.thumbnail}
                  alt="Thumbnail"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : (
                <IconPhoto className="size-5 text-slate-400" />
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "title",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-slate-700 hover:text-slate-900"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Article Title & Excerpt
            <ArrowUpDown className="ml-1.5 size-3.5" />
          </Button>
        ),
        accessorFn: (row) => {
          const en = row.translations?.find((t) => t.language_code === "en");
          const id = row.translations?.find((t) => t.language_code === "id");
          const tr = row.translations?.find((t) => t.language_code === "tr");
          return en?.title || id?.title || tr?.title || row.translations?.[0]?.title || "Untitled";
        },
        cell: ({ row }) => {
          const item = row.original;
          const en = item.translations?.find((t) => t.language_code === "en");
          const id = item.translations?.find((t) => t.language_code === "id");
          const tr = item.translations?.find((t) => t.language_code === "tr");
          const primary = en || id || tr || item.translations?.[0];
          const title = primary?.title || "Untitled Article";
          const slug = primary?.slug || "";
          const excerpt = primary?.excerpt || "";

          const hasEn = Boolean(en?.title);
          const hasId = Boolean(id?.title);
          const hasTr = Boolean(tr?.title);

          return (
            <div className="max-w-[320px] space-y-1">
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/dashboard/articles/edit/${item.id}`}
                  className="font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1 text-xs">
                  {title}
                </Link>
                {item.is_featured && (
                  <Badge
                    variant="secondary"
                    className="h-4 gap-0.5 px-1 text-[9px] font-bold bg-amber-50 text-amber-700 border-amber-200">
                    <IconSparkles className="size-2.5" />
                    Featured
                  </Badge>
                )}
              </div>
              {excerpt ? (
                <p className="text-[11px] text-slate-500 line-clamp-1">{excerpt}</p>
              ) : slug ? (
                <p className="text-[10px] text-slate-400 font-mono line-clamp-1">/{slug}</p>
              ) : null}
              {/* Language Pills */}
              <div className="flex items-center gap-1 pt-0.5">
                <span
                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    hasEn ? "bg-blue-50 text-blue-600 border border-blue-200/60" : "bg-slate-100 text-slate-400"
                  }`}>
                  EN
                </span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    hasId ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : "bg-slate-100 text-slate-400"
                  }`}>
                  ID
                </span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    hasTr ? "bg-slate-100 text-slate-700 border border-slate-200" : "bg-slate-100 text-slate-400"
                  }`}>
                  TR
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Category",
        accessorFn: (row) => row.category?.name || row.category_name || "General",
        cell: ({ row }) => {
          const item = row.original;
          const catName = item.category?.name || item.category_name || "General";
          return (
            <Badge
              variant="outline"
              className="font-medium text-xs text-slate-700 border-slate-200 bg-slate-50/50">
              {catName}
            </Badge>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = (row.original.status || "draft").toLowerCase();
          if (status === "published") {
            return (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Published
              </span>
            );
          }
          if (status === "archived") {
            return (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                <span className="size-1.5 rounded-full bg-slate-400" />
                Archived
              </span>
            );
          }
          return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/70">
              <span className="size-1.5 rounded-full bg-amber-500" />
              Draft
            </span>
          );
        },
      },
      {
        accessorKey: "view_count",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-slate-700 hover:text-slate-900"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Views
            <ArrowUpDown className="ml-1.5 size-3.5" />
          </Button>
        ),
        cell: ({ row }) => {
          const views = row.original.view_count ?? 0;
          return (
            <div className="flex items-center gap-1 text-xs text-slate-600 font-medium">
              <IconEye className="size-3.5 text-slate-400" />
              <span>{views.toLocaleString()}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "updated_at",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-slate-700 hover:text-slate-900"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Updated
            <ArrowUpDown className="ml-1.5 size-3.5" />
          </Button>
        ),
        cell: ({ row }) => {
          const dateStr = row.original.updated_at || row.original.created_at;
          if (!dateStr) return <span className="text-xs text-slate-400">-</span>;
          const formatted = new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          return <span className="text-xs text-slate-500 font-medium">{formatted}</span>;
        },
      },
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
          const item = row.original;
          const en = item.translations?.find((t) => t.language_code === "en");
          const id = item.translations?.find((t) => t.language_code === "id");
          const tr = item.translations?.find((t) => t.language_code === "tr");
          const primary = en || id || tr || item.translations?.[0];
          const displayTitle = primary?.title || "Untitled";
          const slug = primary?.slug || "";

          return (
            <div className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                    <IconDotsVertical className="size-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 bg-white border-slate-200">
                  <DropdownMenuLabel className="text-[11px] font-semibold text-slate-500">
                    Actions
                  </DropdownMenuLabel>
                  <DropdownMenuItem asChild className="text-xs gap-2 cursor-pointer">
                    <Link href={`/dashboard/articles/edit/${item.id}`}>
                      <IconEdit className="size-3.5 text-slate-500" />
                      <span>Edit Article</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="text-xs gap-2 cursor-pointer">
                    <a
                      href={getArticlePreviewUrl(slug)}
                      target="_blank"
                      rel="noopener noreferrer">
                      <IconExternalLink className="size-3.5 text-slate-500" />
                      <span>Preview on Web</span>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setItemToDelete({ id: item.id, title: displayTitle })}
                    className="text-xs gap-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer">
                    <IconTrash className="size-3.5 text-rose-600" />
                    <span>Delete Article</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  // Extract unique category options for filter
  const categoryOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((c) => ({ label: c.name, value: c.name }));
    }
    const set = new Set<string>();
    data.forEach((item) => {
      const name = item.category?.name || item.category_name;
      if (name) set.add(name);
    });
    return Array.from(set).map((name) => ({ label: name, value: name }));
  }, [categories, data]);

  const selectedCategories = (table.getColumn("category")?.getFilterValue() as string[]) ?? [];
  const selectedStatus = (table.getColumn("status")?.getFilterValue() as string[]) ?? [];
  const isFiltered = columnFilters.length > 0;

  return (
    <div className="space-y-3.5">
      {/* Table Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative w-full sm:w-64 md:w-80">
            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input
              placeholder="Search articles by title..."
              value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
              onChange={(e) => table.getColumn("title")?.setFilterValue(e.target.value)}
              className="h-9 pl-8 text-xs bg-white border-slate-200 shadow-2xs focus-visible:ring-blue-500"
            />
          </div>

          {/* Category Filter Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 border-dashed border-slate-300 text-xs font-medium gap-1.5 bg-white hover:bg-slate-50">
                <IconFilter className="size-3.5 text-slate-500" />
                <span>Category</span>
                {selectedCategories.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 rounded-sm px-1 font-mono text-[10px] bg-slate-100 text-slate-700">
                    {selectedCategories.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-52 p-0 bg-white border-slate-200" align="start">
              <Command>
                <CommandInput placeholder="Filter category..." className="h-8 text-xs" />
                <CommandList>
                  <CommandEmpty className="p-2 text-xs text-slate-500">No categories found.</CommandEmpty>
                  <CommandGroup>
                    {categoryOptions.map((opt) => {
                      const isSelected = selectedCategories.includes(opt.value);
                      return (
                        <CommandItem
                          key={opt.value}
                          onSelect={() => {
                            const current = selectedCategories;
                            const next = isSelected
                              ? current.filter((v) => v !== opt.value)
                              : [...current, opt.value];
                            table.getColumn("category")?.setFilterValue(next.length ? next : undefined);
                          }}
                          className="text-xs cursor-pointer">
                          <div
                            className={`mr-2 flex size-4 items-center justify-center rounded-sm border ${
                              isSelected
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-300"
                            }`}>
                            {isSelected && <IconCheck className="size-3 text-white" />}
                          </div>
                          <span className="truncate">{opt.label}</span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {/* Status Filter Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 border-dashed border-slate-300 text-xs font-medium gap-1.5 bg-white hover:bg-slate-50">
                <IconFilter className="size-3.5 text-slate-500" />
                <span>Status</span>
                {selectedStatus.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 rounded-sm px-1 font-mono text-[10px] bg-slate-100 text-slate-700">
                    {selectedStatus.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-0 bg-white border-slate-200" align="start">
              <Command>
                <CommandList>
                  <CommandGroup>
                    {[
                      { label: "Published", value: "published" },
                      { label: "Draft", value: "draft" },
                      { label: "Archived", value: "archived" },
                    ].map((opt) => {
                      const isSelected = selectedStatus.includes(opt.value);
                      return (
                        <CommandItem
                          key={opt.value}
                          onSelect={() => {
                            const current = selectedStatus;
                            const next = isSelected
                              ? current.filter((v) => v !== opt.value)
                              : [...current, opt.value];
                            table.getColumn("status")?.setFilterValue(next.length ? next : undefined);
                          }}
                          className="text-xs cursor-pointer">
                          <div
                            className={`mr-2 flex size-4 items-center justify-center rounded-sm border ${
                              isSelected
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-300"
                            }`}>
                            {isSelected && <IconCheck className="size-3 text-white" />}
                          </div>
                          <span className="truncate">{opt.label}</span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {/* Reset Filters */}
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => table.resetColumnFilters()}
              className="h-9 px-2 text-xs text-slate-500 hover:text-slate-900 gap-1">
              <IconX className="size-3.5" />
              Reset
            </Button>
          )}
        </div>

        {/* View Options Toggle */}
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 text-xs font-semibold gap-1.5 border-slate-200 bg-white">
                <IconColumns className="size-3.5 text-slate-500" />
                <span>Columns</span>
                <IconChevronDown className="size-3 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 bg-white border-slate-200">
              <DropdownMenuLabel className="text-[11px] font-semibold text-slate-500">
                Toggle Columns
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllColumns()
                .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize text-xs cursor-pointer"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}>
                      {column.id.replace("_", " ")}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="border-slate-200/80 shadow-xs bg-white py-0 gap-0 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-100">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent border-slate-100">
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        className="h-9.5 text-xs font-bold text-slate-700 px-4">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="hover:bg-slate-50/60 border-b border-slate-100/80 transition-colors">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-2.5 px-4 text-xs">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-56 text-center py-8">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <IconNews className="size-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-800">No articles found</p>
                        <p className="text-xs text-slate-500 max-w-sm">
                          {isFiltered
                            ? "Try adjusting your search query or filter tags to find matching articles."
                            : "Get started by publishing your first travel guide, blog story, or excursion article."}
                        </p>
                      </div>
                      {onOpenCreate && (
                        <Button
                          size="sm"
                          onClick={onOpenCreate}
                          className="mt-1 h-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5 shadow-xs">
                          <IconPlus className="size-3.5" />
                          <span>Create First Article</span>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>

        {/* Table Pagination */}
        <div className="p-3 border-t border-slate-100">
          <TablePagination
            currentPage={table.getState().pagination.pageIndex + 1}
            pageSize={table.getState().pagination.pageSize}
            totalItems={table.getFilteredRowModel().rows.length}
            itemName="articles"
            onPageChange={(p) => table.setPageIndex(p - 1)}
            onPageSizeChange={(s) => table.setPageSize(s)}
          />
        </div>
      </Card>

      {/* Modern Confirmation Alert Dialog for Deletion */}
      <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent className="max-w-md bg-white border-slate-200">
          <AlertDialogHeader>
            <div className="flex size-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mb-1">
              <IconTrash className="size-5.5" />
            </div>
            <AlertDialogTitle className="text-base font-bold text-slate-900">
              Delete Article
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-900 font-semibold">{itemToDelete?.title}</strong>? This action cannot be undone and will permanently remove this article and its translations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 gap-2">
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-9 text-xs font-semibold border-slate-200">
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="h-9 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold gap-1.5 shadow-sm">
              {isDeleting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <IconTrash className="size-3.5" />
                  <span>Yes, Delete Article</span>
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
