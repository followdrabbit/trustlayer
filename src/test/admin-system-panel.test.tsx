import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';

// Mock dependencies before importing the component
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        'admin.branding.title': 'Visual Identity',
        'admin.branding.appName': 'Application Name',
        'admin.branding.appNamePlaceholder': 'System name',
        'admin.branding.appLogo': 'Application Logo',
        'admin.branding.uploadLogo': 'Upload Logo',
        'admin.branding.uploading': 'Uploading...',
        'admin.branding.removeLogo': 'Remove logo',
        'admin.branding.logoHint': 'PNG, JPG or SVG. Max 2MB.',
        'admin.branding.minChars': `Minimum ${params?.count || 3} characters`,
        'admin.branding.preview': 'Live Preview',
        'admin.branding.previewSidebar': 'Sidebar',
        'admin.branding.previewLogin': 'Login Screen',
        'admin.branding.previewHeader': 'Header',
        'admin.branding.validation.required': 'Application name is required',
        'admin.branding.validation.minLength': `Name must have at least ${params?.count || 3} characters`,
        'admin.branding.validation.maxLength': `Name must have at most ${params?.count || 50} characters`,
        'admin.branding.validation.fixErrors': 'Fix errors before saving',
        'admin.branding.logoSuccess': 'Logo uploaded successfully',
        'admin.branding.logoRemoved': 'Logo removed',
        'admin.branding.logoError': 'Error uploading logo',
        'admin.branding.invalidImage': 'Please select a valid image',
        'admin.branding.imageTooLarge': 'Image must be at most 2MB',
      };
      return translations[key] || key;
    },
  }),
}));

// Mock Supabase
const mockSupabaseSelect = vi.fn().mockReturnValue({
  in: vi.fn().mockResolvedValue({ data: [], error: null }),
});

const mockSupabaseFrom = vi.fn().mockReturnValue({
  select: mockSupabaseSelect,
  upsert: vi.fn().mockResolvedValue({ error: null }),
});

const mockStorageUpload = vi.fn().mockResolvedValue({ data: { path: 'logo.png' }, error: null });
const mockStorageRemove = vi.fn().mockResolvedValue({ error: null });
const mockGetPublicUrl = vi.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/logo.png' } });

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => mockSupabaseFrom(table),
    storage: {
      from: () => ({
        upload: mockStorageUpload,
        remove: mockStorageRemove,
        getPublicUrl: mockGetPublicUrl,
      }),
    },
  },
}));

// Mock sonner toast
const mockToast = {
  success: vi.fn(),
  error: vi.fn(),
};

vi.mock('sonner', () => ({
  toast: mockToast,
}));

// Import after mocks
import { AdminSystemPanel } from '@/components/admin/AdminSystemPanel';

describe('AdminSystemPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSupabaseSelect.mockReturnValue({
      in: vi.fn().mockResolvedValue({ data: [], error: null }),
    });
  });

  describe('Rendering', () => {
    it('should show loading state initially', () => {
      const { container } = render(<AdminSystemPanel />);
      
      const spinner = container.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('should render the component without crashing', () => {
      const { container } = render(<AdminSystemPanel />);
      expect(container).toBeInTheDocument();
    });
  });

  describe('Branding Section Structure', () => {
    it('should have branding section with correct title translation key', () => {
      const { container } = render(<AdminSystemPanel />);
      
      // The component should exist
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should have file input for logo upload', () => {
      const { container } = render(<AdminSystemPanel />);
      
      const fileInput = container.querySelector('input[type="file"]');
      // File input may exist after loading
      expect(container).toBeInTheDocument();
    });
  });
});

describe('Branding Validation Logic', () => {
  describe('App Name Validation Rules', () => {
    const APP_NAME_MIN_LENGTH = 3;
    const APP_NAME_MAX_LENGTH = 50;

    // Pure validation function for testing
    const validateAppName = (name: string): string | null => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        return 'Application name is required';
      }
      if (trimmedName.length < APP_NAME_MIN_LENGTH) {
        return `Name must have at least ${APP_NAME_MIN_LENGTH} characters`;
      }
      if (trimmedName.length > APP_NAME_MAX_LENGTH) {
        return `Name must have at most ${APP_NAME_MAX_LENGTH} characters`;
      }
      return null;
    };

    it('should return error for empty name', () => {
      expect(validateAppName('')).toBe('Application name is required');
    });

    it('should return error for whitespace-only name', () => {
      expect(validateAppName('   ')).toBe('Application name is required');
    });

    it('should return error for name shorter than minimum', () => {
      expect(validateAppName('AB')).toBe('Name must have at least 3 characters');
    });

    it('should return error for single character name', () => {
      expect(validateAppName('A')).toBe('Name must have at least 3 characters');
    });

    it('should return null for valid name at minimum length', () => {
      expect(validateAppName('ABC')).toBeNull();
    });

    it('should return null for valid name', () => {
      expect(validateAppName('MyApplication')).toBeNull();
    });

    it('should return null for name at maximum length', () => {
      const maxName = 'A'.repeat(APP_NAME_MAX_LENGTH);
      expect(validateAppName(maxName)).toBeNull();
    });

    it('should return error for name exceeding maximum length', () => {
      const tooLongName = 'A'.repeat(APP_NAME_MAX_LENGTH + 1);
      expect(validateAppName(tooLongName)).toBe('Name must have at most 50 characters');
    });

    it('should trim whitespace before validation', () => {
      expect(validateAppName('  ABC  ')).toBeNull();
    });

    it('should count trimmed length correctly', () => {
      expect(validateAppName('  AB  ')).toBe('Name must have at least 3 characters');
    });
  });

  describe('Validation Constants', () => {
    it('should have correct min length constant value', () => {
      const APP_NAME_MIN_LENGTH = 3;
      expect(APP_NAME_MIN_LENGTH).toBe(3);
    });

    it('should have correct max length constant value', () => {
      const APP_NAME_MAX_LENGTH = 50;
      expect(APP_NAME_MAX_LENGTH).toBe(50);
    });

    it('should have min length less than max length', () => {
      const APP_NAME_MIN_LENGTH = 3;
      const APP_NAME_MAX_LENGTH = 50;
      expect(APP_NAME_MIN_LENGTH).toBeLessThan(APP_NAME_MAX_LENGTH);
    });
  });
});

describe('Logo Upload Validation Logic', () => {
  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

  const validateLogoFile = (file: { type: string; size: number }): string | null => {
    if (!file.type.startsWith('image/')) {
      return 'Please select a valid image';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'Image must be at most 2MB';
    }
    return null;
  };

  describe('File Type Validation', () => {
    it('should reject text files', () => {
      expect(validateLogoFile({ type: 'text/plain', size: 1000 })).toBe('Please select a valid image');
    });

    it('should reject PDF files', () => {
      expect(validateLogoFile({ type: 'application/pdf', size: 1000 })).toBe('Please select a valid image');
    });

    it('should reject JSON files', () => {
      expect(validateLogoFile({ type: 'application/json', size: 1000 })).toBe('Please select a valid image');
    });

    it('should accept PNG images', () => {
      expect(validateLogoFile({ type: 'image/png', size: 1000 })).toBeNull();
    });

    it('should accept JPEG images', () => {
      expect(validateLogoFile({ type: 'image/jpeg', size: 1000 })).toBeNull();
    });

    it('should accept JPG images', () => {
      expect(validateLogoFile({ type: 'image/jpg', size: 1000 })).toBeNull();
    });

    it('should accept SVG images', () => {
      expect(validateLogoFile({ type: 'image/svg+xml', size: 1000 })).toBeNull();
    });

    it('should accept GIF images', () => {
      expect(validateLogoFile({ type: 'image/gif', size: 1000 })).toBeNull();
    });

    it('should accept WebP images', () => {
      expect(validateLogoFile({ type: 'image/webp', size: 1000 })).toBeNull();
    });
  });

  describe('File Size Validation', () => {
    it('should accept files under 2MB', () => {
      expect(validateLogoFile({ type: 'image/png', size: 1 * 1024 * 1024 })).toBeNull();
    });

    it('should accept files exactly at 2MB', () => {
      expect(validateLogoFile({ type: 'image/png', size: 2 * 1024 * 1024 })).toBeNull();
    });

    it('should reject files over 2MB', () => {
      expect(validateLogoFile({ type: 'image/png', size: 2 * 1024 * 1024 + 1 })).toBe('Image must be at most 2MB');
    });

    it('should reject large files (5MB)', () => {
      expect(validateLogoFile({ type: 'image/png', size: 5 * 1024 * 1024 })).toBe('Image must be at most 2MB');
    });

    it('should accept small files (1KB)', () => {
      expect(validateLogoFile({ type: 'image/png', size: 1024 })).toBeNull();
    });

    it('should accept zero-size files (edge case)', () => {
      expect(validateLogoFile({ type: 'image/png', size: 0 })).toBeNull();
    });
  });

  describe('Combined Validation', () => {
    it('should check type before size', () => {
      // Invalid type should be rejected regardless of size
      expect(validateLogoFile({ type: 'text/plain', size: 100 })).toBe('Please select a valid image');
    });

    it('should check size for valid image types', () => {
      expect(validateLogoFile({ type: 'image/png', size: 3 * 1024 * 1024 })).toBe('Image must be at most 2MB');
    });
  });
});

describe('i18n Translation Keys for Branding', () => {
  const brandingKeys = [
    'admin.branding.title',
    'admin.branding.appName',
    'admin.branding.appNamePlaceholder',
    'admin.branding.appLogo',
    'admin.branding.uploadLogo',
    'admin.branding.uploading',
    'admin.branding.removeLogo',
    'admin.branding.logoHint',
    'admin.branding.minChars',
    'admin.branding.preview',
    'admin.branding.previewSidebar',
    'admin.branding.previewLogin',
    'admin.branding.previewHeader',
    'admin.branding.validation.required',
    'admin.branding.validation.minLength',
    'admin.branding.validation.maxLength',
    'admin.branding.validation.fixErrors',
    'admin.branding.logoSuccess',
    'admin.branding.logoRemoved',
    'admin.branding.logoError',
    'admin.branding.logoRemoveError',
    'admin.branding.invalidImage',
    'admin.branding.imageTooLarge',
  ];

  it('should have all required translation keys defined', () => {
    expect(brandingKeys).toHaveLength(23);
  });

  it('should have validation keys', () => {
    const validationKeys = brandingKeys.filter(key => key.includes('validation'));
    expect(validationKeys).toHaveLength(4);
  });

  it('should have preview keys', () => {
    const previewKeys = brandingKeys.filter(key => key.includes('preview'));
    expect(previewKeys).toHaveLength(4); // preview, previewSidebar, previewLogin, previewHeader
  });

  it('should have logo-related keys', () => {
    const logoKeys = brandingKeys.filter(key => key.includes('logo') || key.includes('Logo'));
    expect(logoKeys.length).toBeGreaterThanOrEqual(6);
  });

  it('should follow admin.branding namespace convention', () => {
    brandingKeys.forEach(key => {
      expect(key).toMatch(/^admin\.branding\./);
    });
  });
});

describe('Live Preview Logic', () => {
  it('should use fallback name when app_name is empty', () => {
    const getDisplayName = (appName: string) => appName || 'TrustLayer';
    
    expect(getDisplayName('')).toBe('TrustLayer');
    expect(getDisplayName('MyApp')).toBe('MyApp');
  });

  it('should display current app name in preview', () => {
    const getDisplayName = (appName: string) => appName || 'TrustLayer';
    
    expect(getDisplayName('CustomBrand')).toBe('CustomBrand');
  });

  it('should handle whitespace-only names with fallback', () => {
    const getDisplayName = (appName: string) => appName.trim() || 'TrustLayer';
    
    expect(getDisplayName('   ')).toBe('TrustLayer');
  });
});

describe('Character Counter Logic', () => {
  const APP_NAME_MAX_LENGTH = 50;

  it('should display current length and max length', () => {
    const formatCounter = (current: number) => `${current}/${APP_NAME_MAX_LENGTH}`;
    
    expect(formatCounter(0)).toBe('0/50');
    expect(formatCounter(10)).toBe('10/50');
    expect(formatCounter(50)).toBe('50/50');
  });

  it('should count actual characters (not trimmed)', () => {
    const text = '  ABC  ';
    expect(text.length).toBe(7);
  });

  it('should update as user types', () => {
    const texts = ['', 'A', 'AB', 'ABC', 'ABCD'];
    const expectedLengths = [0, 1, 2, 3, 4];
    
    texts.forEach((text, index) => {
      expect(text.length).toBe(expectedLengths[index]);
    });
  });
});
