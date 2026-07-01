# 目录规划

```text
DesTopPet/
  README.md
  docs/
    00_references.md
    01_product_requirements.md
    02_solution_architecture.md
    03_product_design.md
    04_project_plan_tasks.md
    05_risks_and_suggestions.md
    06_directory_structure.md
    images/
  research/
    references/
  hardware/
    electronics/
    mechanical/
  firmware/
    esp32_s3/
  backend/
    api/
    ai_services/
  apps/
    desktop_console/
    mobile_companion/
  assets/
    brand/
    pet_states/
  manufacturing/
    bom/
  tests/
    firmware/
    product/
  立创实战派开发板/
    01-例程/
    02-文档/
```

## 目录用途

### docs

放产品、方案、设计、任务、风险等项目管理文档。

### research

放竞品调研、用户访谈记录、参考项目摘录和链接归档。

### hardware

放硬件原理图、模块选型、引脚定义、外壳设计说明。

### firmware

放 ESP32-S3 固件工程。建议第一版工程放在 `firmware/esp32_s3/`。

### backend

放云端服务，包括设备 API、AI 编排、用户配置、提醒服务。

### apps

放配置端。MVP 可以先只做 `desktop_console` 或一个移动网页，后续再决定是否做原生 App。

### assets

放品牌、宠物表情、动画、音效、声音包等素材。

### manufacturing

放 BOM、采购链接、装配说明、小批量生产记录。

### tests

放固件测试、产品测试、用户测试脚本和验收记录。

