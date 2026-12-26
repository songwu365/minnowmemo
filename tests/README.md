# 静态校验

本仓库包含 `tests/validate.cjs`，用于检查 bundle manifest、预设补丁、人设覆盖点、工具组合与公开文档。

在安装了 DeepSeek Harness 的机器上，通过 DSH 的 Electron Node 运行时执行（该运行时能读取安装包自带的 YAML 解析器）：

```powershell
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:DSH_NODE_EXECUTABLE" tests/validate.cjs
```

应输出 13 项 `PASS`，随后是 `13 checks passed.`。

真实预设的行为测试与原始运行记录由维护者在受控环境中执行；公开仓库不包含含本机路径的原始日志。验证范围与结果见 [验证摘要](../docs/验证摘要.md)。
