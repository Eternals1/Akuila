'use client';

import React, { useEffect, useRef } from 'react';

export interface TemplateEditorBridge {
  activePageId: string;
  activeSlideIndex?: number;
  selectedFieldId: string | null;
  editingFieldId: string | null;
  onSelectField: (fieldId: string) => void;
  onStartInlineEdit: (fieldId: string) => void;
  onEndInlineEdit: () => void;
  onChangeField: (fieldId: string, value: string) => void;
  onTriggerPhotoUpload: (fieldId: string) => void;
  onActivePageChange: (pageId: string) => void;
  onActiveSlideChange?: (slideIndex: number) => void;
}

/**
 * Resolves the exact CSS font-family stack for a specific field, ensuring
 * individual field font overrides always take highest priority over global font.
 */
export function resolveFieldFont(
  fieldId: string,
  fieldFonts: Record<string, string> | undefined,
  globalFont: string | undefined,
  fallbackStack = 'sans-serif'
): string {
  const override = fieldFonts?.[fieldId]?.trim();
  const chosen = override && override.length > 0 ? override : globalFont?.trim() || 'Gilroy';
  return `"${chosen}", ${fallbackStack}`;
}

interface CanvasEditableTextProps {
  fieldId: string;
  value: string;
  fallback: string;
  displayValue?: React.ReactNode;
  fontFamily: string;
  tag?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
  multiline?: boolean;
  maxLength?: number;
  style?: React.CSSProperties;
  className?: string;
  bridge?: TemplateEditorBridge;
}

export function CanvasEditableText({
  fieldId,
  value,
  fallback,
  displayValue,
  fontFamily,
  tag = 'span',
  multiline = false,
  maxLength = 300,
  style,
  className,
  bridge,
}: CanvasEditableTextProps) {
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const isSelected = Boolean(bridge && bridge.selectedFieldId === fieldId);
  const isEditing = Boolean(bridge && bridge.editingFieldId === fieldId);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      const len = inputRef.current.value.length;
      try {
        inputRef.current.setSelectionRange(len, len);
      } catch {}
    }
  }, [isEditing]);

  const Tag = tag as React.ElementType;
  const shownContent = displayValue !== undefined ? displayValue : value || fallback;

  if (!bridge) {
    return (
      <Tag className={className} style={{ ...style, fontFamily }}>
        {shownContent}
      </Tag>
    );
  }

  if (isEditing) {
    const sharedInputStyle: React.CSSProperties = {
      width: '100%',
      minWidth: '140px',
      fontFamily,
      fontSize: 'inherit',
      fontWeight: 'inherit',
      fontStyle: 'inherit',
      letterSpacing: 'inherit',
      lineHeight: 'inherit',
      textAlign: (style?.textAlign as React.CSSProperties['textAlign']) ?? 'inherit',
      color: 'inherit',
      background: 'rgba(17, 17, 19, 0.42)',
      border: '1.5px solid #B91C47',
      boxShadow: 'none',
      borderRadius: '8px',
      padding: '0.2em 0.45em',
      outline: 'none',
      resize: multiline ? 'vertical' : 'none',
    };

    return (
      <Tag
        className={className}
        style={{ ...style, fontFamily, position: 'relative', zIndex: 60 }}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        onDoubleClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        {multiline ? (
          <textarea
            ref={(el) => {
              inputRef.current = el;
            }}
            value={value}
            placeholder={fallback}
            maxLength={maxLength}
            rows={3}
            style={sharedInputStyle}
            onChange={(e) => bridge.onChangeField(fieldId, e.target.value)}
            onBlur={() => bridge.onEndInlineEdit()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                bridge.onEndInlineEdit();
              }
            }}
          />
        ) : (
          <input
            ref={(el) => {
              inputRef.current = el;
            }}
            type="text"
            value={value}
            placeholder={fallback}
            maxLength={maxLength}
            style={sharedInputStyle}
            onChange={(e) => bridge.onChangeField(fieldId, e.target.value)}
            onBlur={() => bridge.onEndInlineEdit()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                e.preventDefault();
                bridge.onEndInlineEdit();
              }
            }}
          />
        )}
      </Tag>
    );
  }

  return (
    <Tag
      className={className}
      data-canvas-field={fieldId}
      title="Klik untuk pilih di panel • Klik 2x untuk edit teks langsung"
      style={{
        ...style,
        fontFamily,
        cursor: 'text',
        borderRadius: style?.borderRadius ?? '6px',
        outline: isSelected ? '1.5px solid #B91C47' : '1px dashed transparent',
        outlineOffset: '3px',
        transition: 'outline-color 140ms ease-out',
      }}
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        bridge.onSelectField(fieldId);
      }}
      onDoubleClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        bridge.onSelectField(fieldId);
        bridge.onStartInlineEdit(fieldId);
      }}
    >
      {shownContent}
    </Tag>
  );
}

interface CanvasEditablePhotoProps {
  fieldId: string;
  bridge?: TemplateEditorBridge;
  style?: React.CSSProperties;
  className?: string;
  children: React.ReactNode;
  onNormalClick?: (e: React.MouseEvent) => void;
}

export function CanvasEditablePhoto({
  fieldId,
  bridge,
  style,
  className,
  children,
  onNormalClick,
}: CanvasEditablePhotoProps) {
  const isSelected = Boolean(bridge && bridge.selectedFieldId === fieldId);

  if (!bridge) {
    return (
      <div className={className} style={style} onClick={onNormalClick}>
        {children}
      </div>
    );
  }

  return (
    <div
      className={className}
      data-canvas-field={fieldId}
      title="Klik untuk pilih slot foto di panel edit"
      style={{
        ...style,
        cursor: 'pointer',
        outline: isSelected ? '2px solid #B91C47' : undefined,
        outlineOffset: '2px',
        transition: 'outline-color 140ms ease-out',
      }}
      onClick={(e) => {
        e.stopPropagation();
        bridge.onSelectField(fieldId);
      }}
    >
      {children}
    </div>
  );
}
