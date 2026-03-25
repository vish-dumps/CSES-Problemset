import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { load } from 'cheerio';

const BASE_URL = 'https://cses.fi';

function normalizeMathText(text) {
  return text
    .replaceAll('\\le', '≤')
    .replaceAll('\\ge', '≥')
    .replaceAll('\\neq', '≠')
    .replaceAll('\\to', '→')
    .replaceAll('\\times', '×')
    .replaceAll('\\cdot', '·')
    .replaceAll('\\ldots', '…')
    .replaceAll('\\dots', '…')
    .replaceAll('\\lfloor', '⌊')
    .replaceAll('\\rfloor', '⌋')
    .replaceAll('\\lceil', '⌈')
    .replaceAll('\\rceil', '⌉');
}

function absolutizeLinks($, root) {
  root.find('a[href]').each((_, element) => {
    const href = $(element).attr('href');

    if (href?.startsWith('/')) {
      $(element).attr('href', `${BASE_URL}${href}`);
    }

    $(element).attr('target', '_blank');
    $(element).attr('rel', 'noreferrer');
  });
}

function replaceMathNodes($, root) {
  root.find('.math').each((_, element) => {
    $(element).replaceWith(normalizeMathText($(element).text()));
  });
}

function toCleanHtml(html) {
  const $ = load(`<div id="statement-root">${html}</div>`);
  const root = $('#statement-root');

  replaceMathNodes($, root);
  absolutizeLinks($, root);

  return normalizeMathText(root.html()?.trim() ?? '');
}

function extractExample($, statement) {
  const exampleHeader = statement.find('h1#example, h2#example').first();

  if (!exampleHeader.length) {
    return null;
  }

  let input = '';
  let output = '';
  const notes = [];

  let cursor = exampleHeader.next();

  while (cursor.length && !/^h[12]$/i.test(cursor[0].tagName)) {
    if (cursor.is('p')) {
      const label = cursor.text().trim();

      if (/^Input:?$/i.test(label)) {
        const block = cursor.nextAll('pre').first();
        input = block.text().trim();
      } else if (/^Output:?$/i.test(label)) {
        const block = cursor.nextAll('pre').first();
        output = block.text().trim();
      } else {
        const note = cursor.text().trim();

        if (note.length > 0) {
          notes.push(normalizeMathText(note));
        }
      }
    }

    cursor = cursor.next();
  }

  return {
    input,
    output,
    note: notes.join('\n'),
  };
}

function extractSummary($, statement) {
  const parts = [];

  statement.children().each((_, element) => {
    const tagName = element.tagName?.toLowerCase();

    if (tagName === 'h1' || tagName === 'h2') {
      return false;
    }

    if (tagName === 'p' || tagName === 'ul' || tagName === 'ol') {
      parts.push($.html(element));
    }

    return undefined;
  });

  return toCleanHtml(parts.join(''));
}

async function fetchHtml(path) {
  const response = await fetch(`${BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${path}: ${response.status} ${response.statusText}`);
  }

  return new TextDecoder('utf-8').decode(await response.arrayBuffer());
}

async function getDynamicProgrammingTasks() {
  const html = await fetchHtml('/problemset/list/');
  const match = html.match(/<h2>Dynamic Programming<\/h2><ul class="task-list">([\s\S]*?)<\/ul><h2>/);

  if (!match) {
    throw new Error('Dynamic Programming section was not found on the CSES problem list.');
  }

  return [...match[1].matchAll(/<a href="\/problemset\/task\/(\d+)">([^<]+)<\/a>/g)].map((item) => ({
    id: item[1],
    title: item[2].trim(),
    sourceUrl: `${BASE_URL}/problemset/task/${item[1]}/`,
  }));
}

async function fetchTask(task) {
  const html = await fetchHtml(`/problemset/task/${task.id}/`);
  const $ = load(html);
  const statement = $('.md').first();
  const constraints = $('.task-constraints li')
    .map((_, element) => $(element).text().replace(/\s+/g, ' ').trim())
    .get();

  return {
    ...task,
    timeLimit: constraints.find((entry) => entry.startsWith('Time limit:'))?.replace('Time limit:', '').trim() ?? '',
    memoryLimit: constraints.find((entry) => entry.startsWith('Memory limit:'))?.replace('Memory limit:', '').trim() ?? '',
    summaryHtml: extractSummary($, statement),
    statementHtml: toCleanHtml(statement.html() ?? ''),
    example: extractExample($, statement),
  };
}

async function main() {
  const tasks = await getDynamicProgrammingTasks();
  const detailedTasks = [];

  for (const task of tasks) {
    detailedTasks.push(await fetchTask(task));
  }

  const targetPath = resolve('src/data/generated/cses-dp-statements.json');
  await mkdir(dirname(targetPath), { recursive: true });
  await writeFile(targetPath, `${JSON.stringify(detailedTasks, null, 2)}\n`, 'utf8');

  console.log(`Saved ${detailedTasks.length} CSES DP tasks to ${targetPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
