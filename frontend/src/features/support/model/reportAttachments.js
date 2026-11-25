export const reportAttachmentLimit = 3;
export const reportAttachmentMaxMB = 10;
export const reportAttachmentMaxBytes = reportAttachmentMaxMB * 1024 * 1024;
export const reportAttachmentSizeMessage = `첨부 파일은 파일당 ${reportAttachmentMaxMB}MB까지 올릴 수 있어요.`;
export const reportAttachmentAccept = 'image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf';
const fileExtensions = { 'image/jpeg': /\.jpe?g$/i, 'image/png': /\.png$/i, 'image/webp': /\.webp$/i, 'application/pdf': /\.pdf$/i };

async function validatedBlob(file) {
  if (!file.size || file.size > reportAttachmentMaxBytes) throw new Error(reportAttachmentSizeMessage);
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (signature, offset = 0) => signature.every((value, index) => bytes[index + offset] === value);
  const type = matches([0xff, 0xd8, 0xff]) ? 'image/jpeg'
    : matches([137, 80, 78, 71, 13, 10, 26, 10]) ? 'image/png'
    : matches([82, 73, 70, 70]) && matches([87, 69, 66, 80], 8) ? 'image/webp'
    : matches([37, 80, 68, 70, 45]) ? 'application/pdf' : '';
  if (!fileExtensions[type]?.test(file.name)) throw new Error('파일 형식과 확장자가 일치하는 JPG, PNG, WEBP 또는 PDF를 첨부해 주세요.');
  return file.slice(0, file.size, type);
}

function openAttachments() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mapledew-report-attachments', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function writeAttachments(write) {
  const db = await openAttachments();
  try {
    await new Promise((resolve, reject) => {
      const transaction = db.transaction('files', 'readwrite');
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error);
      write(transaction.objectStore('files'));
    });
  } finally {
    db.close();
  }
}

export async function saveReportFiles(files) {
  if (files.length > reportAttachmentLimit) throw new Error('첨부 파일은 최대 3개까지 올릴 수 있어요.');
  if (!files.length) return [];
  const blobs = await Promise.all(files.map(validatedBlob));
  const attachments = blobs.map((blob, index) => ({
    id: crypto.randomUUID(), name: files[index].name, type: blob.type, size: blob.size,
  }));
  await writeAttachments((store) => attachments.forEach(({ id }, index) => store.add(blobs[index], id)));
  return attachments;
}

export async function removeReportFiles(attachments) {
  if (attachments.length) await writeAttachments((store) => attachments.forEach(({ id }) => store.delete(id)));
}

export async function loadReportFile(id) {
  const db = await openAttachments();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('files').objectStore('files').get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}
