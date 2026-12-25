import { getCommentTime } from '@/lib/comment-time';

interface ExportAuthor {
  name: string | null;
}

interface ExportTag {
  name: string;
}

interface ExportComment {
  id: string;
  parentId: string | null;
  content: string | null;
  timestamp: number;
  timestampEnd: number | null;
  isResolved: boolean;
  voiceUrl: string | null;
  voiceDuration: number | null;
  imageUrl: string | null;
  annotationData: string | null;
  createdAt: Date;
  author: ExportAuthor | null;
  guestName: string | null;
  tag: ExportTag | null;
  replies: Omit<ExportComment, 'replies'>[];
}

export interface ExportCommentRow {
  commentId: string;
  parentCommentId: string | null;
  level: 0 | 1;
  authorName: string;
  authorType: 'user' | 'guest';
  content: string;
  timestamp: number;
  timestampEnd: number | null;
  tag: string;
  isResolved: boolean;
  hasVoiceNote: boolean;
  voiceDuration: number | null;
  hasImageAttachment: boolean;
  hasAnnotation: boolean;
  createdAtIso: string;
}

function csvCell(value: string | number | boolean | null): string {
  const raw = value === null ? '' : String(value);
  const neutralized = /^[\s]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function formatTimestamp(seconds: number): string {
  const totalSeconds = Math.floor(seconds);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function toPdfSafeAscii(value: string): string {
  return value.replace(/[^\x20-\x7E]/g, '?');
}

function escapePdfText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLine(value: string, maxChars: number): string[] {
  const text = value.trim();
  if (!text) return [''];

  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
      continue;
    }

    if (current) lines.push(current);

    if (word.length <= maxChars) {
      current = word;
      continue;
    }

    let chunk = word;
    while (chunk.length > maxChars) {
      lines.push(chunk.slice(0, maxChars));
      chunk = chunk.slice(maxChars);
    }
    current = chunk;
  }

  if (current) lines.push(current);
  return lines;
}

function sanitizeFileSegment(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return cleaned || 'comments';
}

export function buildExportFileBaseName(videoTitle: string, versionNumber: number): string {
  return `${sanitizeFileSegment(videoTitle)}-v${versionNumber}-comments`;
}

export function flattenCommentsForExport(comments: ExportComment[]): ExportCommentRow[] {
  const rows: ExportCommentRow[] = [];

  const ordered = [...comments].sort((a, b) =>
    getCommentTime(a.timestamp, a.content) - getCommentTime(b.timestamp, b.content)
    || a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id)
  );
  for (const comment of ordered) {
    rows.push({
      commentId: comment.id,
      parentCommentId: null,
      level: 0,
      authorName: comment.author?.name || comment.guestName || 'Anonymous',
      authorType: comment.author ? 'user' : 'guest',
      content: comment.content || '',
      timestamp: getCommentTime(comment.timestamp, comment.content),
      timestampEnd: comment.timestampEnd,
      tag: comment.tag?.name || '',
      isResolved: comment.isResolved,
      hasVoiceNote: !!comment.voiceUrl,
      voiceDuration: comment.voiceDuration,
      hasImageAttachment: !!comment.imageUrl,
      hasAnnotation: !!comment.annotationData,
      createdAtIso: comment.createdAt.toISOString(),
    });

    for (const reply of comment.replies) {
      rows.push({
        commentId: reply.id,
        parentCommentId: comment.id,
        level: 1,
        authorName: reply.author?.name || reply.guestName || 'Anonymous',
        authorType: reply.author ? 'user' : 'guest',
        content: reply.content || '',
        timestamp: reply.timestamp,
        timestampEnd: reply.timestampEnd,
        tag: reply.tag?.name || '',
        isResolved: reply.isResolved,
        hasVoiceNote: !!reply.voiceUrl,
        voiceDuration: reply.voiceDuration,
        hasImageAttachment: !!reply.imageUrl,
        hasAnnotation: !!reply.annotationData,
        createdAtIso: reply.createdAt.toISOString(),
      });
    }
  }

  return rows;
}

export function buildCommentsCsv(
  rows: ExportCommentRow[],
  meta: { videoTitle: string; versionNumber: number; versionLabel: string | null }
): string {
  const header = [
    'video_title',
    'version_number',
    'version_label',
    'comment_id',
    'parent_comment_id',
    'thread_level',
    'author_name',
    'author_type',
    'timestamp_seconds',
    'timestamp_hhmmss',
    'timestamp_end_seconds',
    'is_resolved',
    'tag',
    'content',
    'has_voice_note',
    'voice_duration_seconds',
    'has_image_attachment',
    'has_annotation',
    'created_at_iso',
  ];

  const lines = [header.map(csvCell).join(',')];
  for (const row of rows) {
    lines.push(
      [
        meta.videoTitle,
        meta.versionNumber,
        meta.versionLabel || '',
        row.commentId,
        row.parentCommentId,
        row.level,
        row.authorName,
        row.authorType,
        row.timestamp.toFixed(3),
        formatTimestamp(row.timestamp),
        row.timestampEnd === null ? '' : row.timestampEnd.toFixed(3),
        row.isResolved,
        row.tag,
        row.content,
        row.hasVoiceNote,
        row.voiceDuration === null ? '' : row.voiceDuration.toFixed(3),
        row.hasImageAttachment,
        row.hasAnnotation,
        row.createdAtIso,
      ].map(csvCell).join(',')
    );
  }

  return lines.join('\n');
}

function xmlEscape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function docxParagraph(text: string, style?: string): string {
  const pStyle = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : '';
  const lines = text.split(/\r?\n/);
  const runs = lines.map((line, index) => `${index ? '<w:br/>' : ''}<w:r><w:t xml:space="preserve">${xmlEscape(line)}</w:t></w:r>`).join('');
  return `<w:p>${pStyle}${runs}</w:p>`;
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZip(files: Array<{ name: string; content: string }>): Buffer {
  const encoder = new TextEncoder();
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const crc = crc32(data);
    const local = Buffer.alloc(30 + name.length + data.length);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(0, 8); local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28); Buffer.from(name).copy(local, 30); Buffer.from(data).copy(local, 30 + name.length);
    localParts.push(local);
    const central = Buffer.alloc(46 + name.length);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x800, 8);
    central.writeUInt16LE(0, 10); central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28); central.writeUInt16LE(0, 30); central.writeUInt16LE(0, 32); central.writeUInt16LE(0, 34); central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38); central.writeUInt32LE(offset, 42); Buffer.from(name).copy(central, 46);
    centralParts.push(central); offset += local.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

export function buildCommentsDocx(
  rows: ExportCommentRow[],
  meta: { videoTitle: string; versionNumber: number; versionLabel: string | null }
): Buffer {
  const versionTitle = meta.versionLabel ? `第 ${meta.versionNumber} 版（${meta.versionLabel}）` : `第 ${meta.versionNumber} 版`;
  const body = [
    docxParagraph('影片修改建議', 'Title'),
    docxParagraph(`影片：${meta.videoTitle}`),
    docxParagraph(`版本：${versionTitle}`),
    docxParagraph(`留言數：${rows.length}`),
    docxParagraph('使用方式：依照下方秒數與留言逐項修改影片；可將本文件內容交給 AI，請它整理成剪輯待辦清單。'),
    docxParagraph('修改建議', 'Heading1'),
    ...rows.map((row, index) => {
      const who = row.level ? `回覆者：${row.authorName}` : `留言者：${row.authorName}`;
      const timestamp = `${Math.floor(row.timestamp / 60)}:${Math.floor(row.timestamp % 60).toString().padStart(2, '0')}`;
      const details = [docxParagraph(`${index + 1}. ${timestamp}｜${who}`, 'Heading2')];
      if (row.tag) details.push(docxParagraph(`分類：${row.tag}`));
      details.push(docxParagraph(`建議：${row.content || '（未附文字）'}`));
      if (row.isResolved) details.push(docxParagraph('狀態：已處理'));
      return details.join('');
    }),
    docxParagraph('給 AI 的整理指令', 'Heading1'),
    docxParagraph('請根據本文件的影片留言，整理一份清楚、可執行的剪輯修改清單。依影片時間排序，保留每則建議的原意，指出需要修改的秒數與具體動作；若建議互相衝突，請列出並提醒我確認。不要自行新增影片中不存在的內容。'),
  ].join('');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos" w:eastAsia="Microsoft JhengHei"/><w:sz w:val="22"/></w:rPr><w:pPr><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style></w:styles>`;
  return createZip([
    { name: '[Content_Types].xml', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { name: '_rels/.rels', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/document.xml', content: documentXml },
    { name: 'word/styles.xml', content: stylesXml },
    { name: 'word/_rels/document.xml.rels', content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
  ]);
}

export function buildCommentsPdf(
  rows: ExportCommentRow[],
  meta: { videoTitle: string; versionNumber: number; versionLabel: string | null }
): Buffer {
  const lines: string[] = [];
  const versionTitle = meta.versionLabel
    ? `v${meta.versionNumber} (${meta.versionLabel})`
    : `v${meta.versionNumber}`;

  lines.push(`OpenFrame Comments Export`);
  lines.push(`Video: ${meta.videoTitle}`);
  lines.push(`Version: ${versionTitle}`);
  lines.push(`Generated At: ${new Date().toISOString()}`);
  lines.push(`Total Entries: ${rows.length}`);
  lines.push('');

  rows.forEach((row, index) => {
    const prefix = row.level === 1 ? '  Reply' : 'Comment';
    const base = `${index + 1}. ${prefix} ${formatTimestamp(row.timestamp)} by ${row.authorName}`;
    const details = [
      `resolved=${row.isResolved ? 'yes' : 'no'}`,
      `voice=${row.hasVoiceNote ? 'yes' : 'no'}`,
      `image=${row.hasImageAttachment ? 'yes' : 'no'}`,
      `annotation=${row.hasAnnotation ? 'yes' : 'no'}`,
      row.tag ? `tag=${row.tag}` : null,
    ].filter((item): item is string => item !== null).join(', ');

    lines.push(base);
    lines.push(`   ${details}`);
    if (row.content) {
      lines.push(...wrapLine(`   ${row.content}`, 96));
    }
    lines.push(`   created_at=${row.createdAtIso}`);
    lines.push('');
  });

  return buildSimplePdf(lines);
}

function buildSimplePdf(lines: string[]): Buffer {
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 40;
  const lineHeight = 14;
  const maxLinesPerPage = Math.floor((pageHeight - margin * 2) / lineHeight);

  const pages: string[][] = [];
  let currentPage: string[] = [];

  for (const line of lines) {
    if (currentPage.length >= maxLinesPerPage) {
      pages.push(currentPage);
      currentPage = [];
    }
    currentPage.push(line);
  }
  if (currentPage.length > 0) pages.push(currentPage);
  if (pages.length === 0) pages.push(['No comments']);

  const objects: string[] = [];
  const pageRefs: string[] = [];

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = '';
  objects[2] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  for (const pageLines of pages) {
    const contentLines = ['BT', '/F1 11 Tf'];
    pageLines.forEach((line, lineIndex) => {
      const y = pageHeight - margin - lineIndex * lineHeight;
      const safeLine = escapePdfText(toPdfSafeAscii(line));
      contentLines.push(`1 0 0 1 ${margin} ${y} Tm (${safeLine}) Tj`);
    });
    contentLines.push('ET');

    const stream = contentLines.join('\n');
    const contentObject = `<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`;
    const contentObjNumber = objects.length + 1;
    objects.push(contentObject);

    const pageObjNumber = objects.length + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjNumber} 0 R >>`
    );
    pageRefs.push(`${pageObjNumber} 0 R`);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pageRefs.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  objects.forEach((obj, index) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    const objNum = index + 1;
    pdf += `${objNum} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${offsets[i].toString().padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
}
