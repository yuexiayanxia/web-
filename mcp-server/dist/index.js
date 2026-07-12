"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';
async function apiCall(path, options) {
    const { token, ...init } = options || {};
    const headers = {
        'Content-Type': 'application/json',
        ...init?.headers,
    };
    if (token)
        headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BACKEND_URL}${path}`, { ...init, headers });
    return res.json();
}
const tools = [
    {
        name: 'list_tournaments',
        description: '列出所有世界杯赛事',
        inputSchema: { type: 'object', properties: {} },
    },
    {
        name: 'get_schedule',
        description: '获取赛事赛程',
        inputSchema: {
            type: 'object',
            properties: {
                tournamentId: { type: 'number', description: '赛事ID' },
                stage: { type: 'string', description: '比赛阶段（group/round16/quarterfinal/semifinal/final）' },
            },
            required: ['tournamentId'],
        },
    },
    {
        name: 'get_standings',
        description: '获取小组积分榜',
        inputSchema: {
            type: 'object',
            properties: {
                tournamentId: { type: 'number', description: '赛事ID' },
                group: { type: 'string', description: '小组名称（A-H）' },
            },
            required: ['tournamentId'],
        },
    },
    {
        name: 'get_bracket',
        description: '获取淘汰赛对阵图',
        inputSchema: {
            type: 'object',
            properties: { tournamentId: { type: 'number', description: '赛事ID' } },
            required: ['tournamentId'],
        },
    },
    {
        name: 'get_match_detail',
        description: '获取比赛详情',
        inputSchema: {
            type: 'object',
            properties: { matchId: { type: 'number', description: '比赛ID' } },
            required: ['matchId'],
        },
    },
    {
        name: 'make_prediction',
        description: '提交比分预测',
        inputSchema: {
            type: 'object',
            properties: {
                matchId: { type: 'number', description: '比赛ID' },
                homeScore: { type: 'number', description: '预测主队比分' },
                awayScore: { type: 'number', description: '预测客队比分' },
                authToken: { type: 'string', description: '用户认证令牌' },
            },
            required: ['matchId', 'homeScore', 'awayScore', 'authToken'],
        },
    },
    {
        name: 'get_predictions',
        description: '获取用户预测列表',
        inputSchema: {
            type: 'object',
            properties: {
                authToken: { type: 'string', description: '用户认证令牌' },
                tournamentId: { type: 'number', description: '赛事ID（可选）' },
            },
            required: ['authToken'],
        },
    },
];
const server = new index_js_1.Server({ name: 'worldcup-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({ tools }));
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const a = args || {};
    try {
        let result;
        switch (name) {
            case 'list_tournaments':
                result = await apiCall('/api/v1/tournaments');
                break;
            case 'get_schedule':
                result = await apiCall(`/api/v1/tournaments/${a.tournamentId}/matches${a.stage ? '?stage=' + a.stage : ''}`);
                break;
            case 'get_standings':
                result = await apiCall(`/api/v1/tournaments/${a.tournamentId}/standings${a.group ? '?group=' + a.group : ''}`);
                break;
            case 'get_bracket':
                result = await apiCall(`/api/v1/tournaments/${a.tournamentId}/bracket`);
                break;
            case 'get_match_detail':
                result = await apiCall(`/api/v1/matches/${a.matchId}`);
                break;
            case 'make_prediction':
                result = await apiCall(`/api/v1/matches/${a.matchId}/predictions`, {
                    method: 'POST',
                    body: JSON.stringify({ homeScore: a.homeScore, awayScore: a.awayScore }),
                    token: a.authToken,
                });
                break;
            case 'get_predictions':
                result = await apiCall(`/api/v1/predictions${a.tournamentId ? '?tournamentId=' + a.tournamentId : ''}`, {
                    token: a.authToken,
                });
                break;
            default:
                throw new Error(`未知工具: ${name}`);
        }
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
    catch (error) {
        return { content: [{ type: 'text', text: `错误: ${error.message}` }] };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error('World Cup MCP Server running on stdio');
}
main().catch(console.error);
