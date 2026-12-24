# 白色小电视 V16 独立重建

在 Windows 上使用 Python 3.11、Node.js 24 和已安装的 Google Chrome。以下命令在本目录运行。首次安装依赖需要网络，建模和预览导出使用本地文件。

```powershell
Set-Location src
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm install
.\.venv\Scripts\python.exe rebuild.py
```

也可用 pnpm install 安装 Node 依赖。已有环境只需在 src 下执行最后一行。保留 Python 断言，运行期间不要编辑输出文件。程序会覆盖两套同名交付件和本地 ZIP。

## 输入文件

- inputs/front.stl 是前壳基准网格，单位为毫米。check.py 将它移到装配坐标系。
- back.npz 保存后壳基准顶点和三角面。
- inputs/components.json 保存零件顺序、属性和需要沿用的零件网格。design.py 按索引生成其余网格，请勿随意调整顺序。
- 仅需 src 下 Git 跟踪的文件和上述软件依赖。可在空目录复制这份源码后执行重建，无需预先创建 kit 或解压成品。

## 输出和核验

rebuild.py 依次构建 FDM 螺钉版和 SLA 树脂加强版。design.py 生成零件并检查干涉，samples.py 生成 FDM 试件。build.cjs 打包离线页面，test.cjs 通过 Chrome 导出 GLB 和截图。verify16.py 生成试件、DXF 和 3MF，回读几何并核对声孔、外形和零件数量。deliver.py 生成装配说明和本地压缩包。

成功后 kit/FDM 和 kit/SLA 合计包含 58 个交付文件。两份 GLB 分别包含 39 和 35 个部件，3MF 分别包含 9 和 10 个打印件。检查 src 下的 FDM-check.log 和 SLA-check.log，末行应分别为 finished FDM 和 finished SLA。几何校验不能替代实物试印和装配测试。
