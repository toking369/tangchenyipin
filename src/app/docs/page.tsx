import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "使用文档 - 汤臣一品社区平台",
  description: "汤臣一品社区平台新用户快速上手指南",
};

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">汤</span>
            汤臣一品社区平台 · 使用文档
          </h1>
          <Link
            href="/login"
            className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            登录平台
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* 目录 */}
        <nav className="mb-10 p-5 rounded-2xl bg-card border border-border">
          <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">目录</h2>
          <ol className="grid sm:grid-cols-2 gap-1.5 text-sm list-decimal pl-5 marker:text-muted-foreground">
            <li><a href="#overview" className="text-primary hover:underline">平台简介</a></li>
            <li><a href="#register" className="text-primary hover:underline">注册账号</a></li>
            <li><a href="#login" className="text-primary hover:underline">登录</a></li>
            <li><a href="#home" className="text-primary hover:underline">首页</a></li>
            <li><a href="#forum" className="text-primary hover:underline">贴吧：发帖与评论</a></li>
            <li><a href="#market" className="text-primary hover:underline">二手交易：发布与管理</a></li>
            <li><a href="#activities" className="text-primary hover:underline">小区活动：发布与接龙</a></li>
            <li><a href="#profile" className="text-primary hover:underline">个人中心：邀请/密码</a></li>
            <li><a href="#roles" className="text-primary hover:underline">角色与权限</a></li>
            <li><a href="#faq" className="text-primary hover:underline">常见问题</a></li>
          </ol>
        </nav>

        {/* 1. 平台简介 */}
        <Section id="overview" title="一、平台简介" icon="🏠">
          <p>
            汤臣一品社区平台是专为汤臣一品业主打造的内部社区系统，集成了<strong>贴吧讨论、小区活动、二手交易</strong>等功能。
            所有居民通过邀请码注册，确保社区成员的真实性。
          </p>
          <p className="mt-3">
            访问地址：<code className="px-1.5 py-0.5 rounded bg-muted text-primary text-sm">http://124.223.24.154:8080</code>
          </p>
          <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
            <p className="text-sm">
              <strong>快速开始：</strong>新用户请先找已注册的邻居获取邀请链接 →
              点击链接进入注册页 → 填写信息完成注册 → 登录即可使用所有功能。
            </p>
          </div>
        </Section>

        {/* 2. 注册 */}
        <Section id="register" title="二、注册账号" icon="✍️">
          <Callout type="warning">
            注册必须通过<strong>邀请链接</strong>进入，不能直接访问注册页。邀请链接由已注册的邻居在「个人中心」生成，24 小时内有效。
          </Callout>
          <Steps>
            <Step n={1}>找已注册的邻居，请ta在「个人中心」生成邀请链接并发给你。</Step>
            <Step n={2}>点击邀请链接（形如 <code className="text-primary">http://124.223.24.154:8080/register?code=XXXXXXXX</code>），进入注册页。</Step>
            <Step n={3}>填写以下信息：
              <ul className="mt-2 space-y-1 ml-4 list-disc marker:text-muted-foreground">
                <li><strong>昵称</strong>：2–12 字，平台内<strong>唯一不可重复</strong>，注册后可在个人中心每月修改一次</li>
                <li><strong>账号</strong>：4–8 位，首位字母，字母+数字组合（用于登录）</li>
                <li><strong>密码</strong>：至少 6 位</li>
                <li><strong>区域</strong>：B 区 或 C 区</li>
                <li><strong>楼栋</strong>：B 区 1–4 号楼；C 区 1–30 号楼</li>
                <li><strong>房号</strong>：4 位数字，如 <code className="text-primary">0803</code> 表示 08 层 03 室（后两位须 01–04）</li>
              </ul>
            </Step>
            <Step n={4}>确认房号预览（如 <code className="text-primary">B2-0803</code>）正确后，点击「注册」。</Step>
            <Step n={5}>注册成功后，2.5 秒自动跳转登录页，用刚注册的账号密码登录即可。</Step>
          </Steps>
          <Callout type="info">
            <strong>房号名额限制：</strong>每个房号最多注册 2 个账号。如果提示"该房号已满 2 个注册名额"，请联系管理员协调。
          </Callout>
        </Section>

        {/* 3. 登录 */}
        <Section id="login" title="三、登录" icon="🔑">
          <Steps>
            <Step n={1}>访问 <code className="text-primary">http://124.223.24.154:8080/login</code></Step>
            <Step n={2}>输入注册时的<strong>账号</strong>和<strong>密码</strong>（可点眼睛图标查看密码）。</Step>
            <Step n={3}>可选勾选「记住我（30 天内免登录）」——勾选后 30 天内无需重新登录；不勾选则 1 天后需重新登录。</Step>
            <Step n={4}>点击「登录」，成功后跳转到首页。</Step>
          </Steps>
          <Callout type="warning">
            没有邀请码？请联系已注册的邻居获取邀请链接。平台不开放自助注册。
          </Callout>
        </Section>

        {/* 4. 首页 */}
        <Section id="home" title="四、首页" icon="🏡">
          <p>登录后默认进入首页，<strong>数据实时刷新</strong>。整个页面自上而下分为 5 个区块：</p>

          <H3>4.1 欢迎横幅</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>顶部装饰渐变 + 大尺寸渐变头像（颜色按用户名稳定生成）</li>
            <li>左侧显示你的<strong>昵称</strong>和<strong>角色徽章</strong>（居民 / 业委会 / 物业 / 管理员）</li>
            <li>下方依次展示：<strong>房号</strong> · <strong>加入日期</strong> · <strong>已邀请人数</strong></li>
            <li>根据当前时段显示问候语：早上好 / 中午好 / 下午好 / 晚上好 / 夜深了</li>
            <li>右上角显示今日日期 + 今日新增数据徽章（新增帖子 / 新增居民）</li>
          </ul>

          <H3>4.2 数据统计</H3>
          <p>4 张统计卡片，每张独立配色：</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 not-prose mt-2">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <p className="text-sm font-semibold text-amber-500">注册居民</p>
              <p className="text-xs text-muted-foreground mt-1">仅管理员可见，显示总数 + 今日新增</p>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <p className="text-sm font-semibold text-rose-500">社区帖子</p>
              <p className="text-xs text-muted-foreground mt-1">贴吧总帖数 + 今日新增</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-sm font-semibold text-emerald-500">报名中活动</p>
              <p className="text-xs text-muted-foreground mt-1">状态为「报名中」的活动数</p>
            </div>
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20">
              <p className="text-sm font-semibold text-sky-500">在售二手</p>
              <p className="text-xs text-muted-foreground mt-1">状态为「在售」的二手信息数</p>
            </div>
          </div>
          <Callout type="info">
            <strong>权限说明：</strong>「注册居民」卡片<strong>仅管理员可见</strong>。其他角色（居民 / 物业 / 业委会）只看到 3 张卡片，首页网格自动从 4 列切换为 3 列。
          </Callout>

          <H3>4.3 主体两栏</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li><strong>左侧 2/3</strong>：最新贴吧动态，显示最近 5 条帖子（按时间倒序），每条包含头像、标题、作者、分类 chip、评论数</li>
            <li><strong>右侧 1/3 上方</strong>：即将开始的活动，显示状态「报名中」且未开始的 3 个活动（含时间、地点、报名人数）</li>
            <li><strong>右侧 1/3 下方</strong>：最新二手，显示状态「在售」的 4 条最新二手信息（含缩略图、价格、类型 chip）</li>
          </ul>

          <H3>4.4 快速入口</H3>
          <p>4 张彩色图标卡片，每张带当前模块的数据统计：</p>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li><strong>社区贴吧</strong>（amber）— 显示总帖数</li>
            <li><strong>二手交易</strong>（sky）— 显示在售数量</li>
            <li><strong>小区活动</strong>（emerald）— 显示进行中数量</li>
            <li><strong>个人中心</strong>（violet）— 管理员显示「N 居民」，其他角色显示「邀请好友」</li>
          </ul>

          <H3>4.5 我的邀请码 + 文档入口</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>左：金色大字显示邀请码 + 复制按钮（点击复制到剪贴板，1.5 秒后「已复制」状态恢复）</li>
            <li>右：社区使用文档入口（<code className="text-primary">/docs</code>）</li>
          </ul>

          <p className="mt-3 text-muted-foreground">左侧（移动端在顶部）是导航栏，可切换到贴吧、二手、活动、个人中心等模块。</p>
        </Section>

        {/* 5. 贴吧 */}
        <Section id="forum" title="五、贴吧：发帖与评论" icon="💬">
          <H3>5.1 浏览帖子</H3>
          <p>进入「贴吧」可看到所有帖子，支持按 12 个分类筛选（生活闲聊、邻里互助、社区建议、活动组织、美食分享、宠物天地、运动健身、育儿交流、装修家居、数码科技、种植园艺、其他）。点击帖子卡片进入详情。</p>

          <H3>5.2 发布帖子</H3>
          <Steps>
            <Step n={1}>在贴吧列表页点击右上角「发布帖子」按钮。</Step>
            <Step n={2}>选择类型（讨论/求助/分享/活动/建议）和分类。</Step>
            <Step n={3}>填写标题和正文内容。</Step>
            <Step n={4}>可选上传最多 <strong>9 张图片</strong>，第一张作为封面图。</Step>
            <Step n={5}>右侧可实时预览帖子效果，确认后点击「发布帖子」。</Step>
          </Steps>

          <H3>5.3 评论与回复</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>在帖子详情页底部输入框直接评论，回车发送</li>
            <li>支持 <strong>4 层嵌套回复</strong>：可回复评论、回复回复、再回复</li>
            <li>回复时内容会自动加上「回复 @用户名」前缀</li>
            <li>可删除<strong>自己的评论</strong>；管理员/业委会可删除任何人的评论</li>
          </ul>

          <H3>5.4 编辑与删除帖子</H3>
          <p>只有帖子作者能看到「编辑」按钮。编辑模式可修改标题、正文、图片，也可删除整帖（需确认）。</p>
        </Section>

        {/* 6. 二手交易 */}
        <Section id="market" title="六、二手交易：发布与管理" icon="🛍️">
          <H3>6.1 浏览二手</H3>
          <p>进入「二手」可看到所有商品，支持按类型（出售/求购/置换）和 16 个分类筛选。已售商品会显示"已售出"标记。</p>

          <H3>6.2 发布二手信息</H3>
          <Steps>
            <Step n={1}>在二手列表页点击「发布信息」按钮。</Step>
            <Step n={2}>选择类型：出售 / 求购 / 置换。</Step>
            <Step n={3}>选择分类（家具、数码电器、服饰箱包等 16 类）。</Step>
            <Step n={4}>填写标题（必填）和描述（选填）。</Step>
            <Step n={5}>上传图片（最多 9 张，第一张为封面）。</Step>
            <Step n={6}>填写价格（选填）和联系方式（选填，如微信/手机号）。</Step>
            <Step n={7}>点击「发布信息」。</Step>
          </Steps>

          <H3>6.3 管理你的二手信息</H3>
          <p>在二手详情页，<strong>只有发布者</strong>能看到操作按钮：</p>
          <ul className="mt-2 space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li><strong>在售状态</strong>：可「编辑」「标记已售出」「下架」「删除」</li>
            <li><strong>已售/已下架</strong>：可「重新上架」「删除」</li>
          </ul>
          <Callout type="info">
            所有状态变更（标记已售、下架、重新上架、删除）都需要二次确认，避免误操作。
          </Callout>
        </Section>

        {/* 7. 小区活动 */}
        <Section id="activities" title="七、小区活动：发布与接龙" icon="✨">
          <H3>7.1 浏览与发布活动</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>进入「活动」可查看所有活动（按开始时间排序），显示状态、报名人数、名额</li>
            <li>支持按"全部 / 报名中 / 已截止或取消"筛选</li>
            <li>点击「发布活动」可创建活动：填写标题、开始时间、地点、人数上限、费用、联系方式、详情</li>
          </ul>

          <H3>7.2 接龙报名</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>活动详情页底部「接龙报名」区域，会按报名顺序展示所有已接龙用户</li>
            <li>当前用户可以报名或取消报名，报名时可填写备注（如参加人数、特殊需求等，<strong>≤ 100 字</strong>）</li>
            <li>名额限制：若活动设置了「人数上限」，报名满员后新用户无法报名</li>
            <li>活动过期、活动关闭、活动取消后均无法再报名</li>
          </ul>

          <Callout type="info">
            接龙序号按报名时间排列，先报先得；报名后可随时取消。
          </Callout>

          <H3>7.3 活动状态</H3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 not-prose">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-sm font-semibold text-emerald-500">报名中</p>
              <p className="text-xs text-muted-foreground mt-1">活动正常开放，可报名</p>
            </div>
            <div className="p-3 rounded-xl bg-muted/40 border border-border">
              <p className="text-sm font-semibold">已截止</p>
              <p className="text-xs text-muted-foreground mt-1">创建者手动关闭后无法报名</p>
            </div>
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20">
              <p className="text-sm font-semibold text-destructive">已取消</p>
              <p className="text-xs text-muted-foreground mt-1">活动被取消</p>
            </div>
          </div>

          <H3>7.4 活动管理（创建者 / 管理员）</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>活动创建者或管理员可在活动详情页底部管理区执行「截止报名」和「删除活动」</li>
            <li>删除活动会一并删除所有接龙报名记录（不可恢复）</li>
          </ul>
        </Section>

        {/* 8. 个人中心 */}
        <Section id="profile" title="八、个人中心：邀请/密码" icon="👤">
          <p>进入「我的」可管理个人信息、邀请邻居、修改昵称和密码。整个页面自上而下分为 3 个区块：</p>

          <H3>8.1 个人信息卡片</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>顶部装饰渐变 + <strong>大尺寸渐变头像</strong>（按用户名稳定映射 10 种渐变色）</li>
            <li>昵称 + 角色徽章（带角色专属边框色）</li>
            <li>信息行：房号 · 加入日期 · 已邀请人数</li>
            <li><strong>卡片底部 2 列操作栏</strong>：直接点击「✏️ 修改昵称」或「🔒 修改密码」打开对应弹窗</li>
          </ul>

          <H3>8.2 生成邀请链接</H3>
          <Steps>
            <Step n={1}>在个人中心找到「邀请邻居」卡片</Step>
            <Step n={2}>若无邀请码或已过期，点击「生成邀请链接」</Step>
            <Step n={3}>生成后可看到：
              <ul className="mt-1.5 ml-4 list-disc marker:text-muted-foreground">
                <li>完整邀请链接 + 「复制」按钮</li>
                <li>邀请码（8 位字符，金色大字）</li>
                <li>有效期倒计时（24 小时）</li>
                <li>大尺寸二维码（120px，可下载为 PNG 图片分享）</li>
              </ul>
            </Step>
            <Step n={4}>把链接或二维码发给邻居，ta 点击链接即可注册</Step>
          </Steps>
          <Callout type="info">
            邀请码 24 小时有效，<strong>不限制使用次数</strong>（多人可用同一邀请码注册）。点击「重新生成」会作废旧码。
          </Callout>

          <H3>8.3 已邀请的邻居</H3>
          <p>个人中心下方显示通过你的邀请码注册的所有邻居（含头像、昵称、注册日期）。为保护隐私，不显示对方的房号。</p>

          <H3>8.4 修改昵称（弹窗方式）</H3>
          <Steps>
            <Step n={1}>点击个人信息卡片底部的「✏️ 修改昵称」按钮</Step>
            <Step n={2}>弹出<strong>修改昵称弹窗</strong>，顶部展示当前昵称 + 冷却状态徽章（"可修改"绿色 / "X 天后可改"琥珀色）</Step>
            <Step n={3}>在输入框输入新昵称（2–12 字，<strong>唯一不可重复</strong>），下方实时显示字数计数和长度校验</Step>
            <Step n={4}>点击「确认修改」，成功后自动刷新页面生效</Step>
          </Steps>
          <Callout type="warning">
            <strong>每月只能修改一次昵称。</strong>修改后 30 天内不能再改。昵称在平台内唯一，如与他人重复会提示"昵称已被占用"。冷却期间按钮仍可点击，但输入框禁用。
          </Callout>

          <H3>8.5 修改密码（弹窗方式）</H3>
          <Steps>
            <Step n={1}>点击个人信息卡片底部的「🔒 修改密码」按钮</Step>
            <Step n={2}>弹出<strong>修改密码弹窗</strong>，包含三栏：当前密码 / 新密码 / 确认新密码（每栏均可点眼睛图标切换明文）</Step>
            <Step n={3}>输入新密码时，弹窗下方实时显示<strong>5 段密码强度指示器</strong>（弱 / 较弱 / 中等 / 良好 / 强）和长度校验</Step>
            <Step n={4}>弹窗会自动校验：两次输入是否一致 / 新密码是否与旧密码相同</Step>
            <Step n={5}>点击「确认修改」，成功后弹窗自动关闭</Step>
          </Steps>

          <Callout type="info">
            <strong>弹窗通用特性：</strong>点击背景或按 <code className="text-primary">ESC</code> 键关闭弹窗；弹窗打开时页面滚动锁定；输入框按 <code className="text-primary">Enter</code> 键直接提交。
          </Callout>
        </Section>

        {/* 12. 角色权限 */}
        <Section id="roles" title="九、角色与权限" icon="🛡️">
          <p>平台有 4 种角色，权限从高到低：</p>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-2.5 border-b border-border">功能</th>
                  <th className="text-center p-2.5 border-b border-border">居民</th>
                  <th className="text-center p-2.5 border-b border-border">物业</th>
                  <th className="text-center p-2.5 border-b border-border">业委会</th>
                  <th className="text-center p-2.5 border-b border-border">管理员</th>
                </tr>
              </thead>
              <tbody>
                <PermissionRow feat="浏览所有内容" r c p a />
                <PermissionRow feat="发帖/评论/二手" r c p a />
                <PermissionRow feat="生成邀请码" r c p a />
                <PermissionRow feat="修改自己密码" r c p a />
                <PermissionRow feat="删除他人评论" c a />
                <PermissionRow feat="管理后台" a />
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-2">✓ = 可用 · 空 = 不可用</p>
          <Callout type="info">
            注册默认是「居民」角色。如需升级为业委会或物业，请联系管理员在<strong>后台 → 用户管理</strong>中修改你的角色（管理员不能改自己的角色，也不能把别人提升为管理员）。
            <br /><br />
            <strong>管理后台</strong>仅管理员可进入，包含 4 个模块：<strong>用户管理</strong>（查看/搜索居民、调整角色、启用/禁用账号）、<strong>贴吧管理</strong>（查看/删除任意帖子）、<strong>二手管理</strong>（查看/删除任意二手信息）、<strong>分类管理</strong>（新增/编辑/删除贴吧与二手的类型和分类）。
          </Callout>
        </Section>

        {/* 13. FAQ */}
        <Section id="faq" title="十、常见问题" icon="❓">
          <FAQ q="忘记密码怎么办？">
            <p>请联系管理员在后台重置，或让管理员通过其他方式帮你处理。平台暂不提供自助找回密码。</p>
          </FAQ>
          <FAQ q="邀请码过期了怎么办？">
            <p>邀请码 24 小时有效。过期的邀请码无法注册，请找邀请人重新生成一个（在「个人中心」点「重新生成」）。</p>
          </FAQ>
          <FAQ q="房号已经被注册满了怎么办？">
            <p>每个房号最多注册 2 个账号。如果名额已满，请联系管理员协调（可禁用旧账号释放名额）。</p>
          </FAQ>
          <FAQ q="发的帖子/二手能删除吗？">
            <p>可以。在帖子/二手详情页，作者会看到「编辑」按钮，进入编辑模式后可删除。删除后不可恢复。</p>
          </FAQ>
          <FAQ q="如何联系管理员？">
            <p>默认管理员账号：<code className="text-primary">admin</code> / <code className="text-primary">admin123</code>（首次部署后请立即修改密码）。居民可通过邻居引荐联系管理员。</p>
          </FAQ>
          <FAQ q="为什么我的首页看不到「注册居民」统计卡片？">
            <p>「注册居民」数据卡<strong>仅对管理员可见</strong>，出于隐私保护。其他角色（居民 / 物业 / 业委会）的首页只显示 3 张统计卡（社区帖子 / 报名中活动 / 在售二手），网格自动调整为 3 列布局。</p>
          </FAQ>
          <FAQ q="为什么找不到修改昵称 / 修改密码的输入框了？">
            <p>为了界面更整洁，修改昵称和修改密码已改为<strong>弹窗方式</strong>。点击个人信息卡片底部的「✏️ 修改昵称」或「🔒 修改密码」按钮即可打开对应弹窗；按 <code className="text-primary">ESC</code> 键或点击弹窗背景也可关闭。</p>
          </FAQ>
        </Section>

        {/* 底部 */}
        <footer className="mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>汤臣一品社区平台 · 使用文档</p>
          <p className="mt-1">如有疑问请联系管理员或查看常见问题</p>
        </footer>
      </main>
    </div>
  );
}

/* ============ 组件 ============ */

function Section({ id, title, icon, children }: { id: string; title: string; icon: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-12 scroll-mt-20">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        {title}
      </h2>
      <div className="space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-semibold mt-6 mb-2">{children}</h3>;
}

function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="space-y-3 my-4">{children}</ol>;
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
        {n}
      </span>
      <div className="flex-1 pt-0.5">{children}</div>
    </li>
  );
}

function Callout({ type, children }: { type: "info" | "warning"; children: React.ReactNode }) {
  const styles = type === "warning"
    ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400"
    : "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400";
  return (
    <div className={`p-4 rounded-xl border ${styles} text-sm my-4`}>
      {children}
    </div>
  );
}

function FAQ({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 p-4 rounded-xl bg-card border border-border">
      <p className="font-medium mb-2 flex items-start gap-2">
        <span className="text-primary flex-shrink-0">Q:</span>
        <span>{q}</span>
      </p>
      <div className="text-muted-foreground text-sm flex items-start gap-2">
        <span className="text-muted-foreground/60 flex-shrink-0">A:</span>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

function PermissionRow({ feat, r, c, p, a }: { feat: string; r?: boolean; c?: boolean; p?: boolean; a?: boolean }) {
  const Check = () => <span className="text-emerald-500">✓</span>;
  return (
    <tr className="hover:bg-muted/30">
      <td className="p-2.5 border-b border-border">{feat}</td>
      <td className="p-2.5 border-b border-border text-center">{r ? <Check /> : ""}</td>
      <td className="p-2.5 border-b border-border text-center">{p ? <Check /> : ""}</td>
      <td className="p-2.5 border-b border-border text-center">{c ? <Check /> : ""}</td>
      <td className="p-2.5 border-b border-border text-center">{a ? <Check /> : ""}</td>
    </tr>
  );
}
