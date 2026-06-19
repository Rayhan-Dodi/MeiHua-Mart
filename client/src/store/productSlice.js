import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productService } from '../services/productService';

export const fetchProducts = createAsyncThunk(
  'product/fetchList',
  async (params, { rejectWithValue }) => {
    try { return await productService.getProducts(params); }
    catch (err) { return rejectWithValue(err.response?.data?.message); }
  }
);

export const fetchProduct = createAsyncThunk(
  'product/fetchOne',
  async (id, { rejectWithValue }) => {
    try { return await productService.getProduct(id); }
    catch (err) { return rejectWithValue(err.response?.data?.message); }
  }
);

export const fetchFeatured = createAsyncThunk(
  'product/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try { return await productService.getFeatured(); }
    catch (err) { return rejectWithValue(err.response?.data?.message); }
  }
);

const productSlice = createSlice({
  name: 'product',
  initialState: {
    list:        [],
    featured:    [],
    current:     null,
    total:       0,
    page:        1,
    pages:       1,
    loading:     false,
    listLoading: false,
    error:       null,
    filters: {
      category: '', brand: '', country: '', minPrice: '', maxPrice: '',
      moq: '', incoterms: '', sort: 'createdAt', order: 'desc',
    },
  },
  reducers: {
    setFilters:  (s, { payload }) => { s.filters = { ...s.filters, ...payload }; },
    clearFilters:(s) => {
      s.filters = { category:'', brand:'', country:'', minPrice:'', maxPrice:'',
                    moq:'', incoterms:'', sort:'createdAt', order:'desc' };
    },
    setPage:     (s, { payload }) => { s.page = payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending,   (s) => { s.listLoading = true; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, { payload }) => {
        s.listLoading = false;
        s.list  = payload.data;
        s.total = payload.meta.total;
        s.page  = payload.meta.page;
        s.pages = payload.meta.pages;
      })
      .addCase(fetchProducts.rejected,  (s, { payload }) => { s.listLoading = false; s.error = payload; })

      .addCase(fetchProduct.pending,   (s) => { s.loading = true; s.current = null; })
      .addCase(fetchProduct.fulfilled, (s, { payload }) => { s.loading = false; s.current = payload; })
      .addCase(fetchProduct.rejected,  (s, { payload }) => { s.loading = false; s.error = payload; })

      .addCase(fetchFeatured.fulfilled, (s, { payload }) => { s.featured = payload; });
  },
});

export const { setFilters, clearFilters, setPage } = productSlice.actions;

export const selectProducts     = (s) => s.product.list;
export const selectFeatured     = (s) => s.product.featured;
export const selectCurrentProduct = (s) => s.product.current;
export const selectProductMeta  = (s) => ({ total: s.product.total, page: s.product.page, pages: s.product.pages });
export const selectProductLoading = (s) => s.product.loading;
export const selectListLoading  = (s) => s.product.listLoading;
export const selectFilters      = (s) => s.product.filters;

export default productSlice.reducer;
