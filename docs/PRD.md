# 热量记录 — 微信小程序迁移 PRD

**文档版本**：V2.0（迁移专版）  
**产品名称**：卡律-热量记录（Food Calorie）  
**目标平台**：微信小程序（Taro 3.x + React）  
**文档日期**：2026-05-29  
**基准代码**：`src/app/`（React/Vite 移动端原型）  
**关联文档**：[食物数据库导入说明.md](./食物数据库导入说明.md)

---

## 变更说明

| 版本 | 说明 |
|------|------|
| V1.x | 产品构想文档（iOS 蓝主题、2 Tab、云端双存储等目标态） |
| **V2.0** | **以当前 React 原型为唯一基准**，定义 Taro 微信小程序 1:1 迁移范围与验收标准 |

**V2.0 明确排除**（旧 PRD 有、原型未实现）：

- iOS 蓝 `#007AFF` 视觉体系
- 2 Tab 导航（首页 / 我的）
- 云端双存储、微信登录、食材收藏、数据导出
- 左滑删除（原型为按钮删除）

---

## 目录

1. [文档说明](#1-文档说明)
2. [迁移概述](#2-迁移概述)
3. [信息架构与页面映射](#3-信息架构与页面映射)
4. [设计系统](#4-设计系统)
5. [功能需求](#5-功能需求)
6. [数据需求](#6-数据需求)
7. [非功能需求](#7-非功能需求)
8. [Taro 迁移技术约束](#8-taro-迁移技术约束)
9. [版本规划](#9-版本规划)
10. [附录 A：1:1 验收清单](#附录-a11-验收清单)
11. [附录 B：核心测试用例](#附录-b核心测试用例)

---

## 1. 文档说明

### 1.1 文档目的

定义将现有 React 移动端原型 **1:1 迁移** 至微信小程序的产品范围、UI 规范、业务规则与验收标准，供产品、设计、Taro 研发、测试对齐使用。

### 1.2 Parity 原则

迁移后小程序须在以下维度与原型一致：

- 功能行为与业务规则
- 页面布局与信息层级
- Biophilic 自然绿配色与玻璃磨砂视觉
- 中文文案与交互状态（空态、禁用、加载）
- 本地存储键名与数据结构

任何偏离须标注原因并获产品确认。

### 1.3 读者对象

| 角色 | 关注重点 |
|------|----------|
| 产品经理 | 范围边界、版本规划、验收标准 |
| UI/UX | Design Tokens、页面原型、动效 |
| Taro 研发 | 页面映射、API 替代、数据层 |
| 测试 | 附录验收清单与测试用例 |

### 1.4 术语定义

| 术语 | 定义 |
|------|------|
| 食材库 | 内置 JSON 食材数据，含每 100g 营养值 |
| 预选清单 / 购物车 | 当日临时加购区，未计入正式统计 |
| 正式记录 | 用户提交后的饮食记录，计入日统计 |
| 模板 | 用户常用食材组合（V2.0 为 UI mock，见 §5.6） |
| 目标计划 | 用户设定的每日热量及三大营养素目标 |

---

## 2. 迁移概述

### 2.1 现状

项目为 Figma Make 导出的 **React 18 + Vite** 移动端 Web 原型：

- 通过 `AppShell` 模拟手机壳（max-width 430px）
- 状态路由（非 react-router）
- 数据全部存 `localStorage`
- 无原生微信小程序代码

### 2.2 目标

使用 **Taro 3.x + React 语法** 编译为微信小程序，实现与原型 **功能与 UI 完全一致** 的正式产品。

### 2.3 架构映射

```mermaid
flowchart LR
  subgraph current [React_Prototype]
    AppTsx[App.tsx]
    Pages[Page_Components]
    Hooks[Hooks]
    LS[localStorage]
    Foods[foods.json]
  end
  subgraph target [Taro_MiniProgram]
    Config[app.config.ts]
    TaroPages[pages]
    Store[Taro.setStorageSync]
    Bundle[foods_bundle]
  end
  AppTsx --> Config
  Pages --> TaroPages
  Hooks --> Store
  Foods --> Bundle
```

| 原型 | 小程序 |
|------|--------|
| `localStorage` | `Taro.setStorageSync` / `wx.setStorageSync`（键名不变） |
| `App.tsx` 状态路由 | `app.config.ts` tabBar + `Taro.navigateTo` |
| Radix Dialog/Sheet | 自定义弹窗 / 底部抽屉组件 |
| `lucide-react` 图标 | SVG 组件或 iconfont |
| Tailwind 类名 | Taro + Tailwind 插件或 WXSS 变量 |

### 2.4 存储映射

所有 Storage 键名 **保持不变**，便于数据迁移与逻辑复用（见 §6.3）。

---

## 3. 信息架构与页面映射

### 3.1 导航结构

```
启动
└── 未完成引导 → Onboarding（4 步）
└── 已完成引导 → Tab 主框架
    ├── Tab：首页
    ├── Tab：记录
    └── Tab：我的
        ├── 二级：目标计划
        ├── 二级：饮食模板
        ├── 二级：个人资料（用户设置）
        └── 二级：隐私政策

浮层组件（非独立页面）
├── FoodWeightDialog（重量录入）
├── FoodDetailSheet（食材详情）
├── ShoppingCart（预选清单）
├── DatePickerSheet（日期选择）
└── EditFoodDialog（编辑克重）
```

### 3.2 页面映射表

| 类型 | 页面 | 原型组件 | 建议路径 |
|------|------|----------|----------|
| 引导 | 新用户引导 | `OnboardingPage.tsx` | `pages/onboarding/index` |
| Tab | 首页 | `HomePage.tsx` | `pages/home/index` |
| Tab | 记录 | `RecordsPage.tsx` | `pages/records/index` |
| Tab | 我的 | `ProfilePage.tsx` | `pages/profile/index` |
| 二级 | 目标计划 | `GoalSettingPage.tsx` | `pages/goals/index` |
| 二级 | 饮食模板 | `TemplatesPage.tsx` | `pages/templates/index` |
| 二级 | 个人资料 | `UserSettingsPage.tsx` | `pages/settings/index` |
| 二级 | 隐私政策 | `PrivacyPolicyPage.tsx` | `pages/privacy/index` |

### 3.3 Tab Bar 规范

| 属性 | 值 |
|------|-----|
| 项数 | 3：首页 / 记录 / 我的 |
| 选中色 | `#6B8E6F`（moss-green） |
| 未选中色 | `#6B7264`（muted-foreground） |
| 高度 | 80px（5rem）+ `safe-area-inset-bottom` |
| 背景 | `rgba(255,255,255,0.85)` + blur(16px) |
| 顶边框 | `1px solid rgba(107,142,111,0.15)` |

图标：首页 Home、记录 FileText、我的 User（选中态 fill）。

---

## 4. 设计系统

> 基准文件：`src/styles/theme.css`  
> 设计宽度：**750rpx**（原型 430px 壳 ≈ **1px = 1.744rpx**，常用 **2rpx/px** 取整）

### 4.1 视觉基调

| 维度 | 规范 |
|------|------|
| 风格关键词 | Biophilic 自然、玻璃磨砂、大圆角、浅渐变背景 |
| 页面背景渐变 | `#E8F0E3` → `#FDFCF8` → `#F5F1E8`（`bg-gradient-to-br`） |
| 玻璃卡片 | `backdrop-blur-lg` + `rgba(255,255,255,0.85)` + 边框 `rgba(107,142,111,0.15)` |
| 圆角 | 全局 `--radius: 1.25rem`（20px / 40rpx）；主卡 `rounded-3xl`（24px / 48rpx） |

### 4.2 色彩体系

| Token | 色值 | 用途 |
|-------|------|------|
| primary / moss-green | `#6B8E6F` | 主按钮、Tab 选中、进度高亮 |
| leaf-green | `#8FBC8F` | 碳水进度、图表 |
| sky-blue | `#9ECFD9` | 蛋白质进度 |
| earth-brown | `#A68A64` | 脂肪进度 |
| sage-green | `#A8B89D` | 次要色 |
| warm-cream | `#F5F1E8` | 静音背景 |
| soft-white | `#FDFCF8` | 页面底色 |
| natural-dark | `#3A4A3D` | 主文本 |
| muted-foreground | `#6B7264` | 辅助文本 |
| destructive | `#C77C5A` | 删除按钮 |
| 警示橙 | `#FF9500` | BMI 偏重、热量增加 |
| 警示红 | `#FF3B30` | BMI 肥胖、严重警示 |
| 角标橙 | `#FF8B6B` | 购物车数量角标 |

**餐段标识色**

| 餐段 | 色值 |
|------|------|
| 早餐 | `#FF8B6B` |
| 午餐 | `#34C759` |
| 晚餐 | `#7B8FB5` |
| 加餐 | `#FF9500` |

### 4.3 字体与字号（rpx）

| 层级 | 原型 | rpx | 场景 |
|------|------|-----|------|
| 大标题 | text-3xl | 60rpx | 引导页标题 |
| 页面标题 | text-2xl | 48rpx | 各页 h1 |
| 正文 | text-base | 32rpx | 列表、说明 |
| 辅助 | text-sm | 28rpx | 副标题、备注 |
| 极小 | text-xs | 24rpx | 时间戳、角标 |
| 核心数值 | text-4xl | 72rpx | 热量主数字 |

字重：标题 medium/bold，正文 normal。

### 4.4 间距与尺寸（rpx）

| Token | 原型 | rpx | 用途 |
|-------|------|-----|------|
| 页面左右边距 | px-6 | 48rpx | 全局水平内边距 |
| 卡片内边距 | p-6 | 48rpx | 主卡片 |
| 卡片间距 | gap-3~6 | 24~48rpx | 列表间距 |
| 主按钮高度 | h-14 | 112rpx | 全宽主操作 |
| 主按钮圆角 | rounded-2xl | 32rpx | 胶囊按钮 |
| 输入框高度 | h-12 | 96rpx | 搜索框 |
| 头像（顶栏） | size-10 | 80rpx | 首页头像 |
| 头像（资料卡） | size-16~24 | 128~192rpx | 我的页 |
| Tab Bar 高度 | 5rem | 160rpx | 含图标+文字 |

### 4.5 玻璃卡片样式

```
背景: rgba(255,255,255,0.85)
边框: 1px solid rgba(107,142,111,0.15)
模糊: backdrop-filter blur(16~24px)
阴影: 0 8px 32px rgba(107,142,111,0.1)
高级玻璃（我的页）: gradient from-white/30 via-white/12 to-white/5 + ring-white/45
```

### 4.6 动效规范

| 场景 | 时长 | 效果 |
|------|------|------|
| 按钮点击 | 150ms | `active:scale-[0.98]` 或 opacity 0.85 |
| 弹窗出现 | 250~300ms | 透明度 + 高度展开 |
| 购物车展开 | 250ms | height auto + opacity |
| 进度环 | 500ms | stroke-dashoffset transition |
| 购物车提交 | 800ms | 按钮文案「已确认」后关闭 |

限制：仅使用缩放、透明度、平移；禁用复杂 3D。

### 4.7 小程序视觉降级

| 能力 | 降级策略 |
|------|----------|
| `backdrop-filter` | 安卓低端机用 `rgba(255,255,255,0.92)` 纯色 |
| 纸纤维噪点背景 | 可省略，保留渐变光斑即可 |
| `motion` 动画 | CSS transition 或 `Taro.createAnimation` |

---

## 5. 功能需求

### 5.1 新用户引导 【P0】

**原型**：`OnboardingPage.tsx`  
**触发**：`isUserLoggedIn()` 为 false 时全屏展示，完成后进入 Tab 主框架。

#### 步骤流程

| 步骤 | 标题/内容 | 交互规则 |
|------|-----------|----------|
| 1 | 隐私协议 | 须勾选「我已阅读并同意…」；未勾选时「继续」禁用 |
| 2 | 了解你的基本情况 | 年龄滑尺 10~100；性别 男/女；体重滑尺 30~150kg；可「跳过」 |
| 3 | 你的目标是什么? | 四模式卡片 2×2 网格；须选中一项；显示动态 kcal |
| 4 | 一切准备就绪! | 完成动画；按钮文案「开始使用」 |

#### 顶栏

- 显示 `{step} / 4`
- step > 1 显示返回按钮
- step 2~3 显示「跳过」

#### 跳过逻辑

| 步骤 | 行为 |
|------|------|
| 2 | 重置为默认 age=25, gender=男, weight=65，保存 profile，进入 step 3 |
| 3 | 未选则默认 `loss`，保存 goals，进入 step 4 |
| 4 | 同「继续」完成 |

#### 目标模式

| id | 名称 | 图标 | 描述 |
|----|------|------|------|
| maintain | 保持 | 🌿 | 维持当前体重 |
| loss | 减脂 | 🔥 | 健康减重 |
| gain | 增重 | 📈 | 增加体重 |
| muscle | 增肌 | 💪 | 增加肌肉 |

kcal 由 `calculateNutritionGoals(profile, mode)` 实时计算（见 §6.4）。

#### 完成时持久化

- `user_profile`（含默认身高：男 175 / 女 165 / 保密 170）
- `nutrition_goals`
- `selected_goal_mode`
- `onboarding_complete` = `'true'`
- `user_session` = `{ loggedInAt: timestamp }`

#### 文案摘录

- 产品名：「热量记录」
- 副标题：「轻松管理您的健康饮食」
- Step 4：「开始记录你的健康饮食之旅」

---

### 5.2 首页 【P0】

**原型**：`HomePage.tsx`

#### 5.2.1 顶栏

- 左：日期 `{M}月{D}日 · 周{X}` + 问候语 `{时段}，{昵称}`
- 右：圆形头像按钮 → 跳转「我的」Tab

**问候语时段**

| 时段 | 文案 |
|------|------|
| 0~5, 22~23 | 夜深了 |
| 5~9 | 早上好 |
| 9~12 | 上午好 |
| 12~14 | 中午好 |
| 14~18 | 下午好 |
| 18~22 | 晚上好 |

#### 5.2.2 周历条

- 本周一至周日，显示「一~日」+ 日期数字
- 今日：primary 色 + 实心圆底白字
- 非今日：muted 色 + 透明底

#### 5.2.3 热量主卡

- 左：「今日摄入」+ 大数字 `{consumed}` / `{target}` kcal + Badge「正常范围」
- 右：SVG 环形进度 + 中心百分比
- 下：三大营养素 3 列（碳水/蛋白质/脂肪）+ 进度条

默认目标（无 goals 时）：calories 1800, carbs 150, protein 80, fat 50。

#### 5.2.4 搜索与食材列表

- 搜索框 placeholder：「搜索食材...」
- 有内容时右侧显示清空按钮
- 滚动吸顶：`IntersectionObserver` 监听，吸顶时 `top: 16px` + 额外 padding
- 无搜索词：展示 **12** 条精选食材（`getFeaturedFoods(12)`）
- 有搜索词：实时 `searchFoods(query)`，标题「搜索结果 (N)」
- 无结果：「未找到相关食材」「试试其他关键词」

**食材卡片（2 列网格）**

- emoji 头像（`FoodEmojiAvatar`）
- 名称、 `{calories}kcal · 蛋白质{protein}g`
- 「加入」按钮（stopPropagation，打开重量弹窗）
- 点击卡片 → `FoodDetailSheet`

#### 5.2.5 今日饮食摘要

- 标题：「今日饮食」
- 空态：「今天还没有饮食记录」「添加食材到购物车并提交后可查看」
- 有数据：按餐段分组卡片，显示餐段色点、名称、小计 kcal、各食材 `{weight}g · {calories}kcal`

#### 5.2.6 营养计算公式

按 `{weight}g` 计算：

```
calories = round(food.calories * weight / 100)
carbs/protein/fat = round(food.* * weight / 100, 1)
```

---

### 5.3 预选清单（购物车）【P0】

**原型**：`ShoppingCart.tsx` + `useShoppingCart.ts`

#### 展示规则

- `items.length === 0` 时不渲染
- 固定底部，距 Tab Bar `0.75rem + safe-area`

#### 收起态

- 左：购物车图标 + 角标 `{count}`（`#FF8B6B` 底）
- 文案：「预选清单」「{n} 项食材」
- 右：总 kcal + 展开箭头

#### 展开态

- 遮罩 `bg-black/20`
- 营养总计 4 列（kcal / 碳水 / 蛋白质 / 脂肪）
- 食材列表：删除 ×、点击编辑克重、显示营养明细
- 底栏：「清空」（confirm 二次确认）+ 「确认记录」
- 提交后 800ms 显示「已确认」，清空购物车并关闭

#### 业务规则

| 规则 | 说明 |
|------|------|
| 存储键 | `shopping_cart` |
| 结构 | `{ date: "YYYY-MM-DD", items: CartItem[] }` |
| 跨日清空 | `date` 不等于今日则丢弃 |
| 不计入统计 | 仅提交后写入 `food_records` |
| 默认餐段 | `getMealByTime()` |

#### FoodWeightDialog

| 项 | 规则 |
|----|------|
| 餐段 | 早餐/午餐/晚餐/加餐 Tabs |
| 克重 | 1~9999g，默认 `food.defaultWeight` |
| 快捷 | 50 / 100 / 150 / 200 g |
| 营养预览 | 2×2 网格实时计算 |
| 确认 | 克重非法时按钮禁用 |
| 编辑模式 | 从购物车进入，确认后 `updateCartItem` |

#### FoodDetailSheet

- 底部抽屉，max-height 72dvh
- 显示分类 Badge、每 100g 四大营养素 + 进度条
- 建议克重：`food.defaultWeight`g
- 底部按钮：「添加到购物车」→ 关闭 sheet 并打开重量弹窗

---

### 5.4 记录 Tab 【P0】

**原型**：`RecordsPage.tsx`

#### 头部

- 标题：「饮食记录」
- 副标题：「查看和管理你的记录」
- 右：日历按钮 → `DatePickerSheet`
- 当前日期：`yyyy年MM月dd日`

#### 日统计卡

- 「今日摄入总计」+ Badge「已记录 {n} 项」
- 4 列：热量 / 碳水 / 蛋白质 / 脂肪

#### 记录列表

- 按餐段分组，**空餐段不展示**
- 餐段头：彩色图标块 + 名称 + 「{n} 项食材」+ 右侧 kcal
- 每条：名称、克重与 P/C/F、热量、编辑/删除按钮
- 餐段底：「本餐小计」+ 三大营养素合计

#### 空态

- 图标 + 「今日还没有记录」
- 「去首页添加食材，开始记录你的饮食吧」

#### EditFoodDialog

- 标题：「编辑 {name}」
- 反推 per100g 后按新克重计算
- 显示热量变化 diff（增橙 / 减绿）
- 克重未变时按钮文案「关闭」

#### DatePickerSheet

- 月历切换（左右箭头）
- 今日高亮 primary/20 + 小圆点
- 选中态 primary 底白字 scale-110
- 快捷：今天 / 昨天 / 明天

---

### 5.5 目标计划 【P0】

**原型**：`GoalSettingPage.tsx`

#### 头部

- 返回 + 「目标计划」
- 副标题：「基于 BMR/TDEE 公式，按体重 {weight}kg 计算」

#### 四模式预设卡（2×2 渐变）

| 模式 | 渐变 |
|------|------|
| 保持 | `#A8B89D` → `#8FBC8F` |
| 减脂 | `#FF8B6B` → `#FF9500` |
| 增重 | `#9ECFD9` → `#7B8FB5` |
| 增肌 | `#6B8E6F` → `#34C759` |

选中：scale-105 + 右上角白色 Check 圆。

#### 自定义目标

- 四项输入：每日热量 / 碳水化合物 / 蛋白质 / 脂肪
- 改热量 → 等比缩放三大营养素；改营养素 → 反算热量
- 仅允许正整数输入

#### 营养比例卡

- 碳水/蛋白质/脂肪热量占比进度条

#### 底栏

- 「恢复默认」→ 确认弹窗 → 切换 maintain 并按当前 profile 重算
- 「保存目标」→ 写入 `nutrition_goals` + `selected_goal_mode`，返回我的

---

### 5.6 饮食模板 【P1 — 与原型一致】

**原型**：`TemplatesPage.tsx`

> **V2.0 如实记录原型限制**：UI 完整，但数据与交互为 mock。

| 项 | 现状 |
|----|------|
| 数据 | 组件内硬编码 3 条，**未持久化** |
| 套用 | 仅 UI 反馈 1.5s + `console.log`，**不写入购物车** |
| 编辑 | 按钮无功能 |
| 创建 FAB | 按钮无功能 |
| 删除 | 仅从当前 session 内存列表移除 |

**Mock 数据**

1. 健身早餐（breakfast）433 kcal
2. 减脂午餐（lunch）465 kcal
3. 轻晚餐（dinner）253 kcal

迁移时 **保持相同行为**；真实持久化与套用列入 V2.1（§9）。

---

### 5.7 我的 【P0】

**原型**：`ProfilePage.tsx`

#### 用户卡

- 头像（点击进设置）、昵称、「已使用 {n} 天」
- 设置齿轮按钮
- 统计 3 列：今日摄入 / 记录天数 / BMI（含状态文案）

**BMI 规则（亚洲标准）**

| BMI | 状态 | 颜色 |
|-----|------|------|
| < 18.5 | 偏瘦 | `#9ECFD9` |
| 18.5~22.9 | 正常 | `#8FBC8F` |
| 23.0~27.4 | 偏重 | `#FF9500` |
| ≥ 27.5 | 肥胖 | `#FF3B30` |

#### 菜单

**计划与模板**

- 目标计划 — 设定营养目标
- 饮食模板 — 快速记录常用搭配

**数据与隐私**

- 隐私政策 — 查看隐私条款
- 清除数据 — 删除所有记录

#### 清除数据

- AlertDialog 二次确认
- 确认后：清空 `food_records`、`shopping_cart`、用户 session 与 profile/goals
- 回到引导页

#### 页脚

- 「卡律-热量记录 v1.0.0」
- 「自然健康，从记录开始」

---

### 5.8 个人资料（用户设置）【P0】

**原型**：`UserSettingsPage.tsx`

#### 头像

- 点击相机图标选图
- 限制：图片类型、≤ 2MB
- 存为 data URL 至 `user_profile.avatarUrl`
- 错误文案：「请选择图片文件」「图片大小不能超过 2MB」「图片读取失败，请重试」

#### 基本信息

| 字段 | 控件 | 范围 |
|------|------|------|
| 昵称 | Input | 1~20 字符，不能为空 |
| 性别 | 男 / 女 单选 | — |
| 年龄 | Slider | 10~100 |
| 身高 | Slider | 100~220 cm |
| 体重 | Slider | 30~150 kg，步进 0.1 |

#### BMI 预览卡

- 当前 BMI + 健康状态
- 提示：「亚洲BMI标准: 偏瘦 < 18.5 · 正常 18.5-22.9 · 偏重 23.0-27.4 · 肥胖 ≥ 27.5」

#### 保存

- 有修改时底部显示「保存修改」
- 保存成功返回我的，`onSaved` 刷新各页 profile

---

### 5.9 隐私政策 【P0】

**原型**：`PrivacyPolicyPage.tsx`

- 概述卡：「我们的承诺」
- 四条：数据收集 / 数据使用 / 数据安全 / 用户权利
- 免责声明（橙色卡）
- 联系邮箱：`tanjiaxi158@gmail.com`
- 更新日期：2026年05月24日

---

## 6. 数据需求

### 6.1 食材库

| 项 | 值 |
|----|-----|
| 源文件 | `src/app/data/foods.json` |
| 版本 | 2.0.0 |
| 条目数 | 574 |
| 构建脚本 | `npm run build:foods` |
| 检索 API | `searchFoods` / `getFeaturedFoods` / `getFoodByName` |

**FoodItem 结构**

```typescript
interface FoodItem {
  id: string;
  name: string;
  calories: number;      // per 100g
  carbs: number;
  protein: number;
  fat: number;
  defaultWeight: number;
  imageKey: string;
  category: string;
  emoji?: string;
}
```

**小程序打包策略**

1. 构建时打入 **分包** `packageFoods`（预估 JSON ~200KB，需实测）
2. 启动时加载并建立 `Map` 索引（与 `foodRepository.ts` 一致）
3. 主包控制在 2MB 以内；emoji 展示为主，不打包图片资源

### 6.2 核心数据模型

```typescript
interface FoodRecord {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;        // YYYY-MM-DD
  timestamp: number;
}

interface CartItem {
  id: string;
  name: string;
  weight: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  meal: MealType;
}

interface UserProfile {
  name: string;
  avatarUrl?: string;
  weight: number;
  height: number;
  age: number;
  gender: '男' | '女' | '保密' | '';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'high';
}

interface NutritionGoals {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

type GoalMode = 'maintain' | 'loss' | 'gain' | 'muscle';
```

**记录 ID 生成**：`${Date.now()}-${randomBase36(9)}`

### 6.3 Storage 键一览

| Key | 类型 | 说明 |
|-----|------|------|
| `food_records` | `FoodRecord[]` | 全部饮食记录 |
| `shopping_cart` | `{ date, items }` | 当日购物车 |
| `user_profile` | `UserProfile` | 用户资料 |
| `nutrition_goals` | `NutritionGoals` | 营养目标 |
| `selected_goal_mode` | `GoalMode` | 当前目标模式 |
| `onboarding_complete` | `'true'` | 引导完成标记 |
| `user_session` | `{ loggedInAt }` | 会话（算使用天数） |

**清除数据时删除**：除 `food_records`、`shopping_cart` 外，还包括上述用户相关全部键。

**登录态判断** `isUserLoggedIn()`：

1. `onboarding_complete === 'true'`，或
2. `user_session` 存在，或
3. 兼容旧数据：`user_profile` + `nutrition_goals` 均存在

### 6.4 营养计算规则

**来源**：`src/app/utils/nutritionCalc.ts`

#### BMR（Mifflin-St Jeor）

```
男: 10×weight + 6.25×height - 5×age + 5
女: 10×weight + 6.25×height - 5×age - 161
保密: 10×weight + 6.25×height - 5×age - 78
```

#### TDEE

```
TDEE = BMR × activityMultiplier
```

活动系数：sedentary 1.2 / light 1.375 / moderate 1.55 / high 1.725  
（引导与 onboarding 默认 `light`）

#### 目标热量

| 模式 | 公式 |
|------|------|
| maintain | round(TDEE) |
| loss | round(max(TDEE-500, TDEE-400)) |
| gain | round(TDEE + 400) |
| muscle | round(TDEE + 300) |

#### 三大营养素分配

```
蛋白质(g) = round(weight × PROTEIN_G_PER_KG[mode])
脂肪(g) = round(calories × 0.225 / 9)
碳水(g) = max(0, round((calories - 蛋白热量 - 脂肪热量) / 4))
```

| 模式 | 蛋白 g/kg |
|------|-----------|
| maintain | 1.6 |
| loss | 1.8 |
| gain | 1.6 |
| muscle | 2.0 |

#### 自定义目标联动

- 改 macros → `calories = carbs×4 + protein×4 + fat×9`
- 改 calories → 按当前 macros 比例 `scaleMacrosToCalories`

### 6.5 默认餐段时段

**来源**：`src/app/utils/mealTime.ts`

| 时段 | 餐段 |
|------|------|
| 05:00~09:59 | breakfast |
| 10:00~17:59 | lunch |
| 18:00~21:59 | dinner |
| 其余 | snack |

---

## 7. 非功能需求

### 7.1 性能

| 指标 | 目标 |
|------|------|
| 首屏可交互 | < 2s（4G） |
| 食材搜索响应 | < 100ms（本地索引） |
| 列表滚动 | 60fps，无卡顿 |

### 7.2 兼容性

- iOS 微信、Android 微信 **最新两个主版本**
- 适配刘海屏 / 底部安全区（`safe-area-inset`）

### 7.3 隐私与合规

- V2.0 **纯本地存储**，不上传用户数据
- 引导页须勾选隐私协议
- 提供「清除所有数据」能力
- 建议类目：工具 → 健康管理

### 7.4 包体积

- 主包 < 2MB
- 食材库放分包
- 头像 data URL 注意 Storage 10MB 上限

### 7.5 异常处理

| 场景 | 处理 |
|------|------|
| 搜索无结果 | 空状态文案 |
| 克重 < 1 或 > 9999 | 禁用确认按钮 |
| 空购物车提交 | 不展示购物车（length=0） |
| 清空购物车 | `Taro.showModal` 确认 |
| Storage 写入失败 | console.error，不崩溃 |

---

## 8. Taro 迁移技术约束

### 8.1 API 替代对照

| 原型 | Taro / 微信 |
|------|-------------|
| `localStorage` | `Taro.setStorageSync` / `getStorageSync` |
| `window.confirm` | `Taro.showModal` |
| `input[type=file]` | `Taro.chooseMedia` |
| `IntersectionObserver` | `Taro.createIntersectionObserver` |
| `date-fns` | 保留或 `dayjs`（输出格式一致） |
| Radix Dialog | 自定义 `View` + 遮罩层 |
| Radix Sheet | 底部 `View` + transform 动画 |
| `motion/react` | CSS transition |

### 8.2 建议目录结构

```
src/
├── app.config.ts          # tabBar + pages 路由
├── app.tsx
├── pages/
│   ├── onboarding/
│   ├── home/
│   ├── records/
│   ├── profile/
│   ├── goals/
│   ├── templates/
│   ├── settings/
│   └── privacy/
├── components/            # 对应原型 components/
├── hooks/
├── utils/                 # 直接迁移 nutritionCalc 等
├── data/
│   ├── foods.json
│   └── foodRepository.ts
└── styles/
    └── variables.scss     # Design Tokens
```

### 8.3 逻辑复用

以下模块 **原样迁移**（仅替换 storage API）：

- `nutritionCalc.ts`
- `mealTime.ts`
- `userProfileStorage.ts`（localStorage → Taro storage）
- `useFoodRecords` / `useShoppingCart` hooks
- `foodRepository.ts`

### 8.4 app.config.ts 参考

```typescript
export default defineAppConfig({
  pages: [
    'pages/onboarding/index',
    'pages/home/index',
    'pages/records/index',
    'pages/profile/index',
    'pages/goals/index',
    'pages/templates/index',
    'pages/settings/index',
    'pages/privacy/index',
  ],
  tabBar: {
    color: '#6B7264',
    selectedColor: '#6B8E6F',
    backgroundColor: '#ffffff',
    list: [
      { pagePath: 'pages/home/index', text: '首页', iconPath: '...', selectedIconPath: '...' },
      { pagePath: 'pages/records/index', text: '记录', iconPath: '...', selectedIconPath: '...' },
      { pagePath: 'pages/profile/index', text: '我的', iconPath: '...', selectedIconPath: '...' },
    ],
  },
  subPackages: [
    { root: 'packageFoods', pages: [], /* foods.json 静态资源 */ },
  ],
});
```

启动逻辑：在 `app.tsx` 判断 `isUserLoggedIn()`，未登录 `reLaunch` 至 onboarding。

---

## 9. 版本规划

| 版本 | 范围 |
|------|------|
| **V2.0 迁移** | Taro 小程序 1:1 复刻原型全部已实现功能 |
| V2.1 | 模板持久化 + 真实套用至购物车 + 创建/编辑 |
| V2.2 | 微信登录 + 云同步（可选） |
| V2.3 | 食材收藏、数据导出 |

---

## 附录 A：1:1 验收清单

> 测试方法：原型（浏览器 430px 壳）与微信开发者工具 **同操作截图对比**。

### A.1 全局

- [ ] Biophilic 渐变背景色一致
- [ ] Tab Bar 3 项文案、选中色 `#6B8E6F`
- [ ] 安全区底部留白正确
- [ ] 玻璃卡片圆角、边框、阴影视觉一致

### A.2 引导页

- [ ] 4 步流程与顶栏「跳过/返回」逻辑
- [ ] Step 1 未勾选禁用继续
- [ ] Step 3 未选目标禁用继续
- [ ] Step 4 完成动画与「开始使用」
- [ ] 完成后进入首页 Tab

### A.3 首页

- [ ] 日期、问候语、昵称显示
- [ ] 周历今日高亮
- [ ] 热量环与三大营养素数值
- [ ] 搜索吸顶效果
- [ ] 精选 12 条 / 搜索结果
- [ ] 食材卡片点击详情、加入购物车
- [ ] 今日饮食空态与有数据态
- [ ] 预选清单 FAB 角标与展开/收起

### A.4 重量弹窗 / 详情 Sheet

- [ ] 四餐段切换
- [ ] 快捷克重 50/100/150/200
- [ ] 营养预览实时更新
- [ ] 1~9999g 校验
- [ ] 详情 Sheet 营养四格 + 添加按钮

### A.5 购物车

- [ ] 展开营养总计
- [ ] 编辑/删除单品
- [ ] 清空二次确认
- [ ] 确认记录后首页统计更新
- [ ] 跨日自动清空

### A.6 记录 Tab

- [ ] 日期选择与月历
- [ ] 日统计四列
- [ ] 餐段分组卡片
- [ ] 编辑克重后数值重算
- [ ] 删除记录
- [ ] 空态文案

### A.7 我的

- [ ] 头像、昵称、使用天数
- [ ] 三项统计（摄入/天数/BMI）
- [ ] 四个菜单入口
- [ ] 清除数据回引导
- [ ] 页脚版本号

### A.8 目标计划

- [ ] 四模式渐变卡选中态
- [ ] 自定义四项联动
- [ ] 营养比例条
- [ ] 恢复默认确认
- [ ] 保存后首页目标更新

### A.9 饮食模板（mock 行为）

- [ ] 3 条 mock 数据展示
- [ ] 套用 UI 反馈 1.5s，**不写入购物车**
- [ ] 删除仅从列表移除
- [ ] 编辑/创建按钮无功能（与原型一致）

### A.10 个人资料

- [ ] 头像上传 ≤2MB
- [ ] 昵称校验 1~20 字
- [ ] 滑尺范围正确
- [ ] BMI 预览
- [ ] 保存后首页昵称刷新

### A.11 隐私政策

- [ ] 四条内容完整
- [ ] 免责声明、联系邮箱

---

## 附录 B：核心测试用例

### B.1 主路径：首次记录一餐

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 首次打开 | 进入引导 Step 1 |
| 2 | 勾选协议 → 继续 → 跳过 step 2 → 选减脂 → 完成 | 进入首页 |
| 3 | 点击食材「加入」 | 打开重量弹窗，默认餐段按时间 |
| 4 | 选 100g → 确认添加 | 底部出现预选清单角标 1 |
| 5 | 展开 → 确认记录 | 清单消失，首页今日饮食有记录 |
| 6 | 切换记录 Tab | 对应餐段可见该食材 |
| 7 | 首页热量环数值增加 | 与记录 kcal 一致 |

### B.2 目标调整

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 我的 → 目标计划 | 进入二级页 |
| 2 | 选增肌模式 | 自定义区同步预设值 |
| 3 | 保存目标 | 返回我的 |
| 4 | 首页热量目标更新 | 环百分比重算 |

### B.3 记录编辑与删除

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 记录 Tab → 编辑某条 → 改为 150g | 热量按 per100g 重算 |
| 2 | 删除该条 | 列表移除，日统计减少 |
| 3 | 首页今日饮食同步 | 对应项消失 |

### B.4 购物车边界

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 加购后点清空 → 确认 | 清单消失 |
| 2 | 改系统日期至次日再打开 | 购物车为空 |
| 3 | 克重输入 0 | 确认按钮禁用 |

### B.5 清除数据

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 我的 → 清除数据 → 确认 | 回到引导 Step 1 |
| 2 | 完成引导后 | 记录为空，目标为默认 |

### B.6 个人资料

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 修改昵称为空 → 保存 | 提示「昵称不能为空」 |
| 2 | 上传 >2MB 图片 | 提示大小限制 |
| 3 | 保存合法昵称 | 首页问候语昵称更新 |

### B.7 模板 mock（V2.0 必测）

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 我的 → 饮食模板 | 显示 3 条 mock |
| 2 | 套用模板 | 按钮变「已套用」1.5s |
| 3 | 回首页看购物车 | **仍为空**（与原型一致） |

---

**文档结束**
