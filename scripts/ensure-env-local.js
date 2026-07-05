const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const envLocalPath = path.join(root, ".env.local");
const envExamplePath = path.join(root, ".env.local.example");

if (fs.existsSync(envLocalPath)) {
  process.exit(0);
}

if (!fs.existsSync(envExamplePath)) {
  console.error(
    "오류: .env.local.example 파일이 없습니다. NEXT_PUBLIC_API_URL 설정 예시 파일을 추가해주세요."
  );
  process.exit(1);
}

fs.copyFileSync(envExamplePath, envLocalPath);
console.warn(
  "⚠️ .env.local이 없어서 자동 생성했습니다. 내용을 확인하세요"
);
