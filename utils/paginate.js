const paginate = async (model, quey = {}, reqQuery = {}, options = {}) => {
  const { page = 1, limit = 2, sort = "-createdAt" } = reqQuery;
  const paginationsOptions = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    ...options,
  };

  try {
    const result = await model.paginate(quey, paginationsOptions);

    return {
      data: result.docs,
      page: result.page,
      prevPage: result.prevPage,
      currentPage: result.currentPage,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
      limit: result.limit,
      totalDocs: result.totalDocs,
      totalPages: result.totalPages,
      counter: result.pagingcounter,
      nextPage: result.nextPage,
    };
  } catch (error) {
    console.log("Pagination Error", error.message);
  }
};

module.exports = paginate;
