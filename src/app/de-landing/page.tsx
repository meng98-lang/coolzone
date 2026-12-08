import fs from 'fs';
import path from 'path';

export default function DeLandingPage() {
  // 使用 __dirname 或 process.cwd() 获取项目根目录
  const basePath = process.cwd();
  const htmlPath = path.join(basePath, 'public', 'de-landing.html');
  
  let html = '<h1>Loading...</h1>';
  try {
    html = fs.readFileSync(htmlPath, 'utf-8');
  } catch (e) {
    console.error('Failed to read de-landing.html:', e);
  }
  
  return (
    <div dangerouslySetInnerHTML={{ __html: html }} />
  );
}

