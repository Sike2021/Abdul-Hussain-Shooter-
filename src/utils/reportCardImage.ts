export interface TeacherReportItem {
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  status: 'correct' | 'partial' | 'review' | 'incorrect';
  points: number;
}

export interface TeacherReportPayload {
  studentName: string;
  dateISO: string;
  topicFocus: string;
  totalQuestions: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  totalPoints: number;
  topicsToRevise: string[];
  items: TeacherReportItem[];
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

/**
 * Generates a crisp PNG image of the Daily Test results for the student to save
 * and share with their teacher for checking (works 100% offline).
 */
export async function generateDailyTestReportCanvas(
  payload: TeacherReportPayload
): Promise<HTMLCanvasElement> {
  const width = 1080;
  const maxItemsShown = Math.min(payload.items.length, 10);
  const height = 680 + maxItemsShown * 96 + 170;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Background
  ctx.fillStyle = '#F8F9FC';
  ctx.fillRect(0, 0, width, height);

  // Top Header Band (Indigo)
  ctx.fillStyle = '#4338CA';
  ctx.fillRect(0, 0, width, 168);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px system-ui, -apple-system, sans-serif';
  ctx.fillText("Sike's Grammar", 48, 68);

  ctx.fillStyle = '#E0E7FF';
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Daily Test Report Card · Teacher Check Sheet', 48, 108);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Date: ${payload.dateISO}  |  Focus: ${payload.topicFocus}`, 48, 144);

  // Student & Summary Card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DFE4F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(40, 196, width - 80, 200, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#14182B';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Student: ${payload.studentName || 'Student Learner'}`, 68, 246);

  const accuracy =
    payload.totalQuestions > 0
      ? Math.round(
          ((payload.correctCount + payload.partialCount * 0.5) / payload.totalQuestions) * 100
        )
      : 0;

  // 4 Metric Boxes
  const boxes = [
    { label: 'TOTAL SCORE', val: `${payload.totalPoints} pts`, color: '#4338CA' },
    { label: 'ACCURACY', val: `${accuracy}%`, color: '#059669' },
    { label: 'CORRECT', val: `${payload.correctCount} / ${payload.totalQuestions}`, color: '#059669' },
    { label: 'PARTIAL / WRONG', val: `${payload.partialCount} / ${payload.incorrectCount}`, color: '#F43F5E' },
  ];
  boxes.forEach((b, i) => {
    const bx = 68 + i * 240;
    ctx.fillStyle = '#F8F9FC';
    ctx.beginPath();
    ctx.roundRect(bx, 274, 222, 96, 14);
    ctx.fill();

    ctx.fillStyle = '#4E5673';
    ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(b.label, bx + 16, 304);

    ctx.fillStyle = b.color;
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(b.val, bx + 16, 348);
  });

  // Topics to Revise strip
  ctx.fillStyle = '#FFFBEB';
  ctx.strokeStyle = '#FDE68A';
  ctx.beginPath();
  ctx.roundRect(40, 416, width - 80, 68, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#92400E';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  const reviseText =
    payload.topicsToRevise.length > 0
      ? `Topics to Revise: ${payload.topicsToRevise.join(', ')}`
      : 'Topics to Revise: None — Great work on this Daily Test!';
  ctx.fillText(reviseText.slice(0, 88), 64, 456);

  // Question-by-Question Review Header
  ctx.fillStyle = '#14182B';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('Question Review (For Teacher Checking)', 44, 526);

  let y = 550;
  payload.items.slice(0, maxItemsShown).forEach((item, index) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DFE4F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(40, y, width - 80, 86, 12);
    ctx.fill();
    ctx.stroke();

    const statusBadge =
      item.status === 'correct'
        ? { label: 'CORRECT', color: '#059669' }
        : item.status === 'partial' || item.status === 'review'
        ? { label: 'PARTIAL', color: '#D97706' }
        : { label: 'NEEDS FIX', color: '#F43F5E' };

    ctx.fillStyle = statusBadge.color;
    ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Q${index + 1} · ${statusBadge.label} (+${item.points})`, 58, y + 26);

    ctx.fillStyle = '#14182B';
    ctx.font = '17px system-ui, -apple-system, sans-serif';
    const qLines = wrapText(ctx, `Prompt: ${item.prompt}`, 740);
    ctx.fillText(qLines[0] || '', 260, y + 26);

    ctx.fillStyle = '#4E5673';
    ctx.font = '16px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Student: ${(item.studentAnswer || '(blank)').slice(0, 42)}   |   Model: ${item.correctAnswer.slice(0, 42)}`,
      58,
      y + 62
    );

    y += 96;
  });

  // Teacher Check Signature Box
  const sigY = y + 22;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#4338CA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(40, sigY, width - 80, 110, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#14182B';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('Teacher Signature: ________________________', 68, sigY + 46);
  ctx.fillText('Teacher Remarks: ______________________________________', 520, sigY + 46);

  ctx.fillStyle = '#4E5673';
  ctx.font = '15px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    "Sike's Grammar · Bilingual English + Sindhi Learning App · Owned by Sikandar Ali (Sike Ali)",
    68,
    sigY + 86
  );

  return canvas;
}

export async function downloadReportCardPng(payload: TeacherReportPayload): Promise<string> {
  const canvas = await generateDailyTestReportCanvas(payload);
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `english-grammar-daily-test-${payload.dateISO}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return dataUrl;
}

export async function shareReportCardPng(payload: TeacherReportPayload): Promise<'shared' | 'downloaded'> {
  const canvas = await generateDailyTestReportCanvas(payload);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));

  if (blob && typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
    const file = new File([blob], `grammar-daily-test-${payload.dateISO}.png`, {
      type: 'image/png',
    });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Daily Grammar Test Report Card',
          text: `Daily Test by ${payload.studentName} (${payload.totalPoints} pts)`,
          files: [file],
        });
        return 'shared';
      } catch {
        // User cancelled or share unsupported -> fall back to download
      }
    }
  }

  await downloadReportCardPng(payload);
  return 'downloaded';
}
