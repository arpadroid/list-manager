import { ArpaElementConfigType } from '@arpadroid/ui';

export type ListInfoConfigType = ArpaElementConfigType & {
    hasPrevNext?: boolean;
    hasRefresh?: boolean;
    hasClearFilters?: boolean;
    txtClearFilters?: string;
    txtNoResults?: string;
    txtResults?: string;
    txtNextPage?: string;
    txtPrevPage?: string;
    txtRefresh?: string;
};
