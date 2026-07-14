#!/bin/bash
# ============================================
# 世界杯赛事信息与互动预测平台
# 镜像启动脚本 — linux/amd64
# ============================================
# 使用方式：
#   1. 将此"2-X64运行产物包"文件夹复制到仓库根目录
#   2. chmod +x 启动.sh && ./启动.sh
# ============================================

set -e

echo "========================================="
echo "  世界杯赛事信息与互动预测平台"
echo "  镜像构建与启动 (linux/amd64)"
echo "========================================="

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "[错误] 未检测到 Docker，请先安装 Docker"
    exit 1
fi

# 检查是否在正确目录（需要有 docker-compose.yml 和 ../backend ../frontend）
if [ ! -f "docker-compose.yml" ]; then
    echo "[错误] 未找到 docker-compose.yml，请在本目录下执行"
    exit 1
fi

echo ""
echo "[1/3] 停止旧容器..."
docker compose down 2>/dev/null || true

echo "[2/3] 构建镜像 (linux/amd64)..."
docker compose build --no-cache

echo "[3/3] 启动服务..."
docker compose up -d

echo ""
echo "等待服务就绪..."
sleep 12

echo ""
echo "--- 验证后端 API ---"
curl -s http://localhost:3001/api/v1/tournaments | python3 -m json.tool 2>/dev/null | head -6 || echo "(请手动访问 http://localhost:3001/api/v1/tournaments)"

echo ""
echo "--- 验证前端 ---"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null || echo "等待中")
echo "前端 HTTP 状态: $HTTP_CODE"

echo ""
echo "========================================="
echo "  启动成功！"
echo ""
echo "  前端:       http://localhost:3000"
echo "  后端 API:   http://localhost:3001/api/v1/tournaments"
echo "  Swagger:    http://localhost:3001/swagger-ui"
echo ""
echo "  管理员账户: admin / admin123456"
echo ""
echo "  停止服务:   docker compose down"
echo "========================================="
