export const paginatedResponse = <T>(data: T[], total: number, page: number, limit: number) => ({
  success: true,
  data,
  pagination: {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  },
});
