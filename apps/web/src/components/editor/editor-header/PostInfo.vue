<script setup lang="ts">
import type { Post, PostAccount } from '@md/shared/types'
import { Check, ChevronDown, ChevronRight, Info, Loader2, Minus } from '@lucide/vue'
import { CheckboxIndicator, CheckboxRoot, Primitive } from 'reka-ui'
import { accountHandle, isSignedInAccount } from '@/lib/post/account-label'
import { extractPublishDraft } from '@/lib/post/publish-draft'
import { useEditorStore } from '@/stores/editor'
import { useRenderStore } from '@/stores/render'
import { useUIStore } from '@/stores/ui'

defineOptions({
  inheritAttrs: false,
})

const { t, locale } = useI18n()
const editorStore = useEditorStore()
const { editor } = storeToRefs(editorStore)

const renderStore = useRenderStore()
const { output } = storeToRefs(renderStore)

const uiStore = useUIStore()
const { isMobile } = storeToRefs(uiStore)

// COSE has no Firefox listing yet, so only Chromium-based browsers can install it from a store.
const EXTENSION_STORE_URLS = {
  chrome: `https://chromewebstore.google.com/detail/ilhikcdphhpjofhlnbojifbihhfmmhfk`,
  edge: `https://microsoftedge.microsoft.com/addons/detail/lgjcbaepfacbaelnojpbfehnifdhajfh`,
} as const
const isFirefox = /firefox|fxios/i.test(navigator.userAgent)

const dialogVisible = ref(false)
const thumbPreviewVisible = ref(false)
const extensionInstalled = ref(false)
const allAccounts = ref<PostAccount[]>([])
const logoutPlatforms = ref<string[]>([])
const logoutPending = ref(false)
const logoutTarget = ref('')
const postTaskDialogVisible = ref(false)
const devtoGuideOpen = ref(false)
const devtoFormHeight = ref(160)
const isCheckingDevto = ref(false)
const devtoSetupUrl = computed(() => {
  if (!devtoGuideOpen.value)
    return null
  const src = window.$cose?.getDevtoSetupUrl?.()
  if (!src)
    return null
  try {
    const url = new URL(src)
    if (!['chrome-extension:', 'moz-extension:'].includes(url.protocol) || url.pathname !== '/devto-connect.html')
      return null
    url.searchParams.set('lang', locale.value)
    return url
  }
  catch {
    return null
  }
})
const devtoAccount = computed(() => allAccounts.value.find(account => account.type === 'devto'))

type SelfHostedPlatform = 'wordpress' | 'halo'
const selfHostedSetup = ref<SelfHostedPlatform | null>(null)
const selfHostedFormHeight = ref(280)

function isSelfHosted(type: string): type is SelfHostedPlatform {
  return type === 'wordpress' || type === 'halo'
}

function selfHostedUrl(type: SelfHostedPlatform) {
  const cose = window.$cose
  const src = type === 'halo' ? cose?.getHaloSetupUrl?.() : cose?.getWordPressSetupUrl?.()
  if (!src)
    return null
  try {
    const url = new URL(src)
    if (!['chrome-extension:', 'moz-extension:'].includes(url.protocol) || url.pathname !== `/${type}-connect.html`)
      return null
    url.searchParams.set('lang', locale.value)
    return url
  }
  catch {
    return null
  }
}

const selfHostedSetupUrl = computed(() => selfHostedSetup.value ? selfHostedUrl(selfHostedSetup.value) : null)

function toggleSelfHosted(type: SelfHostedPlatform) {
  selfHostedFormHeight.value = 280
  selfHostedSetup.value = selfHostedSetup.value === type ? null : type
}

const form = ref<Post>({
  title: ``,
  desc: ``,
  thumb: ``,
  content: ``,
  markdown: ``,
  accounts: [] as PostAccount[],
})

const allowPost = computed(() => extensionInstalled.value && allAccounts.value.some(a => a.checked && isSignedInAccount(a)))

const platformCategories = [
  {
    id: `media`,
    platforms: [`wechat`, `toutiao`, `zhihu`, `baijiahao`, `wangyihao`, `sohu`, `weibo`, `bilibili`, `sspai`, `twitter`, `douyin`, `xiaohongshu`, `rednote`, `douban`, `xueqiu`],
  },
  {
    id: `blog`,
    platforms: [`csdn`, `cnblogs`, `juejin`, `medium`, `devto`, `cto51`, `segmentfault`, `oschina`, `infoq`, `jianshu`, `wordpress`, `halo`, `substack`],
  },
  {
    id: `cloud`,
    platforms: [`tencentcloud`, `aliyun`, `huaweicloud`, `huaweidev`, `qianfan`, `alipayopen`, `modelscope`, `volcengine`, `elecfans`],
  },
]

// Category collapse state (cloud/dev collapsed by default)
const collapsedCategories = ref<Set<string>>(new Set([`cloud`]))

function toggleCategory(categoryName: string) {
  if (collapsedCategories.value.has(categoryName)) {
    collapsedCategories.value.delete(categoryName)
  }
  else {
    collapsedCategories.value.add(categoryName)
  }
}

const substackSetupOpen = ref(false)
const substackFormHeight = ref(120)
const substackSetupUrl = computed(() => {
  const src = extensionInstalled.value && window.$cose?.getSubstackSetupUrl?.()
  if (!src)
    return null
  try {
    const url = new URL(src)
    if (!['chrome-extension:', 'moz-extension:'].includes(url.protocol) || url.pathname !== '/substack-connect.html')
      return null
    url.searchParams.set('lang', locale.value)
    return url
  }
  catch {
    return null
  }
})
const substackPlaceholder: PostAccount = {
  uid: 'substack',
  type: 'substack',
  title: 'Substack',
  displayName: 'Substack',
  icon: 'https://substack.com/favicon.ico',
  home: '',
  checked: false,
  loggedIn: false,
}

const accountsByCategory = computed(() => {
  return platformCategories.map(category => ({
    id: category.id,
    name: t(`postInfo.categories.${category.id}`),
    accounts: category.platforms
      .map(type => allAccounts.value.find(a => a.type === type)
        ?? (type === 'substack' && extensionInstalled.value ? substackPlaceholder : undefined))
      .filter((a): a is PostAccount => a !== undefined),
  }))
})

// Whether category is fully selected (logged-in only)
function isCategoryAllSelected(accounts: PostAccount[]) {
  const loggedInAccounts = accounts.filter(isSignedInAccount)
  return loggedInAccounts.length > 0 && loggedInAccounts.every(a => a.checked)
}

function isCategoryIndeterminate(accounts: PostAccount[]) {
  const loggedInAccounts = accounts.filter(isSignedInAccount)
  const checkedCount = loggedInAccounts.filter(a => a.checked).length
  return checkedCount > 0 && checkedCount < loggedInAccounts.length
}

function toggleCategorySelectAll(accounts: PostAccount[]) {
  const loggedInAccounts = accounts.filter(isSignedInAccount)
  const allSelected = loggedInAccounts.every(a => a.checked)
  loggedInAccounts.forEach(a => a.checked = !allSelected)
}

function prePost() {
  // Start detection when extension installed but no account data
  if (extensionInstalled.value && allAccounts.value.length === 0) {
    // Fire-and-forget; detection runs in background
    startLoginDetection()
  }

  const markdown = editor.value?.state.doc.toString() ?? ``
  const draft = extractPublishDraft(output.value, markdown)
  form.value = {
    ...draft,
    content: output.value,
    markdown,
    accounts: allAccounts.value.filter(account => account.type !== `ipfs`),
  }
}

watch(dialogVisible, (newVal) => {
  if (newVal) {
    void window.$cose?.getLogoutPlatforms?.().then((platforms) => {
      logoutPlatforms.value = window.$cose?.clearPlatformSession && Array.isArray(platforms) ? platforms : []
    }).catch(() => {
      logoutPlatforms.value = []
    })
    prePost()
  }
  else {
    selfHostedSetup.value = null
    substackSetupOpen.value = false
  }
})

function getInitialPlatforms(): PostAccount[] {
  if (typeof window.$cose?.getPlatforms === `function`) {
    return window.$cose.getPlatforms().map(platform => ({
      ...platform,
      checked: false,
      loggedIn: false,
      isChecking: true,
    }))
  }
  return []
}

let loginCheckToken = 0
let loginCheckTimer: ReturnType<typeof setTimeout> | undefined

function stopLoginCheckTimer() {
  if (loginCheckTimer === undefined)
    return
  clearTimeout(loginCheckTimer)
  loginCheckTimer = undefined
}

function applyDetectedAccount(account: PostAccount, pendingOnly = false) {
  const index = allAccounts.value.findIndex(item => item.type === account.type && (!pendingOnly || item.isChecking))
  if (index === -1)
    return
  const current = allAccounts.value[index]
  allAccounts.value[index] = {
    ...account,
    checked: account.loggedIn ? current.checked : false,
    isChecking: false,
  }
}

function finishPendingAccounts(token: number) {
  if (token !== loginCheckToken)
    return
  allAccounts.value = allAccounts.value.map(account => account.isChecking ? { ...account, isChecking: false } : account)
  stopLoginCheckTimer()
}

// Async login check with progressive UI updates.
// A newer check invalidates callbacks and timers from the previous one.
function startLoginDetection() {
  const cose = window.$cose
  if (!cose)
    return

  const token = ++loginCheckToken
  stopLoginCheckTimer()

  const initialPlatforms = getInitialPlatforms()
  if (initialPlatforms.length > 0)
    allAccounts.value = initialPlatforms

  const pendingTypes = () => allAccounts.value.filter(account => account.isChecking).map(account => account.type)

  loginCheckTimer = setTimeout(() => {
    if (token !== loginCheckToken)
      return
    const pending = pendingTypes()
    if (!pending.length)
      return

    // Retry only rows still waiting, then stop the spinner if the retry itself stalls.
    const fallbackTimer = setTimeout(finishPendingAccounts, 10000, token)
    void Promise.resolve(cose.getAccounts?.((accounts) => {
      clearTimeout(fallbackTimer)
      if (token !== loginCheckToken)
        return
      for (const account of accounts)
        applyDetectedAccount(account, true)
      finishPendingAccounts(token)
    }, pending)).catch(() => {
      clearTimeout(fallbackTimer)
      finishPendingAccounts(token)
    })
  }, 15000)

  if (typeof cose.getAccountsProgressive === `function`) {
    cose.getAccountsProgressive(
      (account: PostAccount) => {
        if (token !== loginCheckToken)
          return
        applyDetectedAccount(account)
        if (!pendingTypes().length)
          stopLoginCheckTimer()
      },
      () => {
        if (token !== loginCheckToken || pendingTypes().length)
          return
        stopLoginCheckTimer()
      },
    )
  }
  else {
    cose.getAccounts?.((resp: PostAccount[]) => {
      if (token !== loginCheckToken)
        return
      stopLoginCheckTimer()
      allAccounts.value = resp.map(account => ({ ...account, checked: false, isChecking: false }))
    })
  }
}

async function recheckDevto() {
  if (isCheckingDevto.value)
    return

  isCheckingDevto.value = true
  try {
    await window.$cose?.getAccounts?.((accounts) => {
      const account = accounts.find(item => item.type === 'devto')
      const index = allAccounts.value.findIndex(item => item.type === 'devto')
      if (account && index !== -1)
        allAccounts.value[index] = { ...account, isChecking: false }
    }, ['devto'])
  }
  catch {
    // Keep the guide open when account detection fails.
  }
  finally {
    isCheckingDevto.value = false
  }
}

function onDevtoFrameMessage(event: MessageEvent) {
  const url = devtoSetupUrl.value
  const frame = document.querySelector<HTMLIFrameElement>('#devto-key-frame')
  if (!url || !frame || event.source !== frame.contentWindow
    || event.origin !== `${url.protocol}//${url.host}`) {
    return
  }

  if (event.data?.type === 'cose-devto-form-height') {
    const height = event.data.height
    if (Number.isInteger(height) && height > 0 && height <= 480)
      devtoFormHeight.value = height
  }
  else if (event.data?.type === 'cose-devto-connection-changed') {
    void recheckDevto()
  }
}

async function logoutPlatform(account: PostAccount) {
  if (logoutPending.value)
    return
  logoutPending.value = true
  logoutTarget.value = account.type
  try {
    const result = await window.$cose?.clearPlatformSession?.(account.type, locale.value)
    if (result?.status !== `cleared` && result?.status !== `missing`)
      return

    let refreshed = false
    try {
      await window.$cose?.getAccounts?.((accounts) => {
        const next = accounts.find(item => item.type === account.type)
        if (!next)
          return
        refreshed = true
        applyDetectedAccount(next)
      }, [account.type])
    }
    catch {
      // The session is already cleared; replace the stale signed-in row below.
    }
    if (!refreshed)
      applyDetectedAccount({ ...account, loggedIn: false })
  }
  catch {
    // Leave the current row in place when logout fails before the session is cleared.
  }
  finally {
    logoutPending.value = false
  }
}

onMounted(() => window.addEventListener('message', onDevtoFrameMessage))
onUnmounted(() => {
  window.removeEventListener('message', onDevtoFrameMessage)
  loginCheckToken += 1
  stopLoginCheckTimer()
})

// Legacy getAccounts for checkExtension
async function getAccounts(): Promise<void> {
  return new Promise((resolve) => {
    startLoginDetection()
    resolve()
  })
}

function post() {
  form.value.accounts = allAccounts.value.filter(a => a.checked && isSignedInAccount(a))
  postTaskDialogVisible.value = true
  dialogVisible.value = false
}

function onUpdate(val: boolean) {
  if (!val) {
    dialogVisible.value = false
  }
}

function getPlatformUrl(type: string): string {
  const urls: Record<string, string> = {
    csdn: 'https://blog.csdn.net',
    juejin: 'https://juejin.cn',
    wechat: 'https://mp.weixin.qq.com',
    zhihu: 'https://www.zhihu.com/signin',
    toutiao: 'https://mp.toutiao.com',
    segmentfault: 'https://segmentfault.com/user/login',
    cnblogs: 'https://i.cnblogs.com/articles/edit',
    oschina: 'https://my.oschina.net/blog/write',
    cto51: 'https://blog.51cto.com/blogger/publish?&newBloger=2',
    infoq: 'https://xie.infoq.cn/draft/',
    jianshu: 'https://www.jianshu.com/sign_in',
    baijiahao: 'https://baijiahao.baidu.com',
    wangyihao: 'https://mp.163.com/subscribe_v4/index.html#/article-publish',
    tencentcloud: 'https://cloud.tencent.com/developer',
    medium: 'https://medium.com/m/signin',
    sspai: 'https://sspai.com/write',
    sohu: 'https://mp.sohu.com/mpfe/v4/login',
    bilibili: 'https://passport.bilibili.com/login',
    weibo: 'https://passport.weibo.com/sso/signin',
    aliyun: 'https://account.aliyun.com/login/login.htm',
    huaweicloud: 'https://bbs.huaweicloud.com/blogs/article',
    huaweidev: 'https://developer.huawei.com/consumer/cn/blog/create',
    twitter: 'https://x.com/compose/articles/edit/',
    qianfan: 'https://qianfan.cloud.baidu.com/qianfandev/topic/create',
    alipayopen: 'https://open.alipay.com/portal/forum/post/add#article',
    modelscope: 'https://modelscope.cn/learn/create',
    volcengine: 'https://developer.volcengine.com/articles/draft',
    douyin: 'https://creator.douyin.com/creator-micro/content/post/article?default-tab=5&enter_from=publish_page&media_type=article&type=new',
    xiaohongshu: 'https://creator.xiaohongshu.com/publish/publish?from=menu&target=article',
    rednote: 'https://creator.rednote.com/',
    elecfans: 'https://www.elecfans.com/d/article/md/',
    douban: 'https://www.douban.com/note/create',
    xueqiu: 'https://www.xueqiu.com/',
  }
  return urls[type] || '#'
}

const selfHostedChecks = { wordpress: 0, halo: 0 }

async function recheckSelfHosted(type: SelfHostedPlatform) {
  const check = ++selfHostedChecks[type]
  try {
    await window.$cose?.getAccounts?.((accounts) => {
      const account = accounts.find(a => a.type === type)
      const index = allAccounts.value.findIndex(a => a.type === type)
      if (account && index >= 0 && check === selfHostedChecks[type])
        allAccounts.value[index] = { ...account, isChecking: false }
    }, [type])
  }
  catch {
    // The extension can be reloaded while the dialog is open.
  }
}

function initializeSelfHostedFrame(event: Event) {
  const url = selfHostedSetupUrl.value
  const frame = event.currentTarget as HTMLIFrameElement
  if (url)
    frame.contentWindow?.postMessage({ type: `cose-${selfHostedSetup.value}-initialize` }, `${url.protocol}//${url.host}`)
}

useEventListener('message', (event: MessageEvent) => {
  const url = selfHostedSetupUrl.value
  const frame = document.querySelector<HTMLIFrameElement>('#self-hosted-setup-frame')
  const type = selfHostedSetup.value
  if (!type || !url || !frame || event.source !== frame.contentWindow || event.origin !== `${url.protocol}//${url.host}`)
    return

  if (event.data?.type === `cose-${type}-form-height`) {
    const height = event.data.height
    if (Number.isInteger(height) && height > 0 && height <= 640)
      selfHostedFormHeight.value = height
  }
  else if (event.data?.type === `cose-${type}-connection-changed`) {
    void recheckSelfHosted(type)
  }
})

function initializeSubstackFrame(event: Event) {
  const url = substackSetupUrl.value
  const frame = event.currentTarget as HTMLIFrameElement
  if (url)
    frame.contentWindow?.postMessage({ type: 'cose-substack-initialize' }, `${url.protocol}//${url.host}`)
}

useEventListener('message', (event: MessageEvent) => {
  const url = substackSetupUrl.value
  const frame = document.querySelector<HTMLIFrameElement>('#substack-setup-frame')
  if (!url || !frame || event.source !== frame.contentWindow || event.origin !== `${url.protocol}//${url.host}`)
    return

  if (event.data?.type === 'cose-substack-form-height') {
    const height = event.data.height
    if (Number.isInteger(height) && height > 0 && height <= 640)
      substackFormHeight.value = height
  }
  else if (event.data?.type === 'cose-substack-connection-changed') {
    substackSetupOpen.value = false
    startLoginDetection()
  }
})

function onAvatarError(account: PostAccount, event: Event) {
  const img = event.target as HTMLImageElement
  if (!account)
    return
  img.style.display = 'none'
}

function checkExtension() {
  if (window.$cose !== undefined) {
    extensionInstalled.value = true
    getAccounts()
    return
  }

  // Poll every 500ms for 5s if extension not loaded
  const EXTENSION_CHECK_INTERVAL_MS = 500
  const MAX_EXTENSION_CHECKS = 10
  let count = 0
  const timer = setInterval(async () => {
    if (window.$cose !== undefined) {
      extensionInstalled.value = true
      await getAccounts()
      clearInterval(timer)
      return
    }

    count++
    if (count > MAX_EXTENSION_CHECKS) {
      clearInterval(timer)
    }
  }, EXTENSION_CHECK_INTERVAL_MS)
}

onBeforeMount(() => {
  checkExtension()
})
</script>

<template>
  <div v-bind="$attrs">
    <Dialog v-model:open="dialogVisible" @update:open="onUpdate">
      <DialogTrigger>
        <Button v-if="!isMobile" variant="outline" class="h-9">
          {{ t('postInfo.publish') }}
        </Button>
      </DialogTrigger>
      <DialogContent
        class="!max-w-[95vw] !w-[min(750px,95vw)] max-h-[85vh] flex flex-col overflow-hidden"
        @interact-outside="(selfHostedSetup || substackSetupOpen) && $event.preventDefault()"
      >
        <DialogHeader>
          <DialogTitle>{{ t('postInfo.title') }}</DialogTitle>
          <DialogDescription class="text-left leading-relaxed">
            {{ t('postInfo.description') }}
          </DialogDescription>
        </DialogHeader>
        <div class="flex-1 overflow-y-auto p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex flex-col gap-4">
          <Alert v-if="!extensionInstalled">
            <Info class="h-4 w-4" />
            <AlertTitle>{{ t('postInfo.extensionMissingTitle') }}</AlertTitle>
            <AlertDescription>
              <p>{{ t('postInfo.extensionMissingDescription') }}</p>
              <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <a :href="EXTENSION_STORE_URLS.chrome" target="_blank" rel="noopener noreferrer" class="underline text-primary">{{ t('postInfo.extensionChromeLinkText') }}</a>
                <a :href="EXTENSION_STORE_URLS.edge" target="_blank" rel="noopener noreferrer" class="underline text-primary">{{ t('postInfo.extensionEdgeLinkText') }}</a>
              </div>
              <p v-if="isFirefox" class="mt-2 font-medium text-destructive">
                {{ t('postInfo.extensionUnsupportedBrowser') }}
              </p>
            </AlertDescription>
          </Alert>

          <Alert>
            <Info class="h-4 w-4" />
            <AlertDescription>
              <i18n-t keypath="postInfo.coseHint" tag="span">
                <template #githubLink>
                  <a href="https://github.com/doocs/cose" target="_blank" rel="noopener noreferrer" class="underline">{{ t('postInfo.coseGithubText') }}</a>
                </template>
              </i18n-t>
              <br>
              <i18n-t keypath="postInfo.coseContribute" tag="span">
                <template #issueLink>
                  <a href="https://github.com/doocs/cose/issues" target="_blank" rel="noopener noreferrer" class="underline">{{ t('postInfo.issueLinkText') }}</a>
                </template>
              </i18n-t>
            </AlertDescription>
          </Alert>

          <div v-if="extensionInstalled" class="w-full flex flex-col gap-4">
            <div class="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(5.5rem,auto)_1fr] sm:gap-x-4">
              <Label for="thumb" class="sm:text-end">
                {{ t('postInfo.cover') }}
              </Label>
              <div class="flex min-w-0 items-center gap-2">
                <Input id="thumb" v-model="form.thumb" :placeholder="t('postInfo.coverPlaceholder')" class="min-w-0 flex-1" />
                <Button v-if="form.thumb" variant="outline" size="sm" class="shrink-0" @click="thumbPreviewVisible = true">
                  {{ t('common.view') }}
                </Button>
              </div>
            </div>
            <div class="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(5.5rem,auto)_1fr] sm:gap-x-4">
              <Label for="title" class="sm:text-end">
                {{ t('postInfo.titleLabel') }}
              </Label>
              <Input id="title" v-model="form.title" :placeholder="t('postInfo.titlePlaceholder')" class="min-w-0" />
            </div>
            <div class="grid grid-cols-1 items-start gap-2 sm:grid-cols-[minmax(5.5rem,auto)_1fr] sm:gap-x-4">
              <Label for="desc" class="sm:pt-2 sm:text-end">
                {{ t('postInfo.descLabel') }}
              </Label>
              <Textarea id="desc" v-model="form.desc" :placeholder="t('postInfo.descPlaceholder')" class="min-w-0" />
            </div>

            <div class="grid grid-cols-1 items-start gap-2 sm:grid-cols-[minmax(5.5rem,auto)_1fr] sm:gap-x-4">
              <Label class="sm:pt-1 sm:text-end">
                {{ t('postInfo.platform') }}
              </Label>
              <div class="min-w-0 flex-1 space-y-3">
                <div v-for="category in accountsByCategory" :key="category.id">
                  <div class="flex items-center gap-2 mb-2">
                    <div
                      class="flex items-center gap-1 cursor-pointer select-none text-sm font-medium text-muted-foreground hover:text-foreground"
                      @click="toggleCategory(category.id)"
                    >
                      <ChevronDown v-if="!collapsedCategories.has(category.id)" class="h-4 w-4" />
                      <ChevronRight v-else class="h-4 w-4" />
                      <span>{{ category.name }}</span>
                      <span class="text-xs">({{ category.accounts.length }})</span>
                    </div>
                    <div class="flex items-center gap-1 ml-2">
                      <CheckboxRoot
                        :model-value="isCategoryAllSelected(category.accounts) ? true : isCategoryIndeterminate(category.accounts) ? 'indeterminate' : false"
                        class="bg-background hover:bg-muted h-[18px] w-[18px] flex shrink-0 appearance-none items-center justify-center border border-gray-300 rounded-[3px] outline-hidden"
                        @click.stop="toggleCategorySelectAll(category.accounts)"
                      >
                        <CheckboxIndicator>
                          <Check v-if="isCategoryAllSelected(category.accounts)" class="h-3 w-3" />
                          <Minus v-else-if="isCategoryIndeterminate(category.accounts)" class="h-3 w-3" />
                        </CheckboxIndicator>
                      </CheckboxRoot>
                      <span class="text-xs text-muted-foreground">{{ t('common.selectAll') }}</span>
                    </div>
                  </div>
                  <div v-show="!collapsedCategories.has(category.id)" class="grid grid-cols-1 gap-x-6 gap-y-2 pl-5 sm:grid-cols-2">
                    <div
                      v-for="account in category.accounts"
                      :key="account.uid"
                      class="flex min-w-0 items-center gap-2"
                    >
                      <CheckboxRoot
                        v-model="account.checked"
                        :disabled="!isSignedInAccount(account)"
                        class="bg-background hover:bg-muted h-[18px] w-[18px] flex shrink-0 appearance-none items-center justify-center border border-gray-300 rounded-[3px] outline-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckboxIndicator>
                          <Check v-if="account.checked" class="h-3 w-3" />
                        </CheckboxIndicator>
                      </CheckboxRoot>
                      <img
                        v-if="account.icon"
                        :src="account.icon"
                        alt=""
                        class="inline-block h-[16px] w-[16px] shrink-0"
                      >
                      <span class="truncate text-sm font-medium">{{ account.title }}</span>
                      <template v-if="account.isChecking">
                        <Loader2 class="ml-1 h-3.5 w-3.5 animate-spin text-muted-foreground" />
                        <span class="text-xs text-muted-foreground">{{ t('postInfo.checking') }}</span>
                      </template>
                      <template v-else-if="isSignedInAccount(account) || (account.type === 'substack' && account.loggedIn)">
                        <img
                          v-if="account.avatar"
                          :src="account.avatar"
                          alt=""
                          class="ml-1 h-4 w-4 rounded-full object-cover"
                          @error="onAvatarError(account, $event)"
                        >
                        <span v-if="accountHandle(account)" class="truncate text-sm text-muted-foreground">@{{ accountHandle(account) }}</span>
                        <button
                          v-if="logoutPlatforms.includes(account.type)"
                          :disabled="logoutPending"
                          :aria-busy="logoutPending && logoutTarget === account.type"
                          type="button"
                          class="shrink-0 cursor-pointer rounded px-1 py-1 text-xs text-primary underline-offset-4 hover:underline focus-visible:ring-2"
                          @click.stop="logoutPlatform(account)"
                        >
                          <Loader2 v-if="logoutPending && logoutTarget === account.type" class="mr-1 inline-block h-3 w-3 animate-spin" aria-hidden="true" />
                          {{ t('common.logout') }}
                        </button>
                        <button
                          v-if="account.type === 'devto'"
                          type="button"
                          :aria-expanded="devtoGuideOpen"
                          aria-controls="devto-setup"
                          class="shrink-0 text-sm font-medium text-primary hover:underline"
                          @click="devtoGuideOpen = !devtoGuideOpen"
                        >
                          {{ t(devtoGuideOpen ? 'postInfo.devtoCollapse' : 'postInfo.devtoReplaceKey') }}
                        </button>
                      </template>
                      <button
                        v-else-if="account.type === 'devto'"
                        type="button"
                        :aria-expanded="devtoGuideOpen"
                        aria-controls="devto-setup"
                        class="ml-1 text-sm font-medium text-primary hover:underline"
                        @click="devtoGuideOpen = !devtoGuideOpen"
                      >
                        {{ t(devtoGuideOpen ? 'postInfo.devtoCollapse' : 'postInfo.devtoConnect') }}
                      </button>
                      <span v-else-if="account.type === 'substack' && !substackSetupUrl" class="text-xs text-muted-foreground">
                        {{ t('postInfo.substackUpdateExtension') }}
                      </span>
                      <span v-else-if="account.accountClosed" class="text-xs text-muted-foreground">
                        {{ t('postInfo.platformAccountClosed') }}
                      </span>
                      <Primitive
                        v-else-if="!isSelfHosted(account.type) && account.type !== 'substack'"
                        as="a"
                        :href="getPlatformUrl(account.type)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="ml-1 text-sm text-muted-foreground hover:underline"
                      >
                        {{ t('common.login') }}
                      </Primitive>
                      <button
                        v-if="account.type === 'substack' && !account.isChecking && substackSetupUrl"
                        type="button"
                        class="ml-1 shrink-0 text-sm text-primary hover:underline"
                        :aria-expanded="substackSetupOpen"
                        aria-controls="substack-setup"
                        @click="substackSetupOpen = !substackSetupOpen"
                      >
                        {{ substackSetupOpen ? t('common.close') : isSignedInAccount(account) ? t('commandPalette.group.settings') : t('postInfo.substackConnect') }}
                      </button>
                      <button
                        v-if="isSelfHosted(account.type) && (account.type === 'halo' || !account.isChecking) && extensionInstalled && selfHostedUrl(account.type)"
                        type="button"
                        class="ml-1 shrink-0 text-sm text-muted-foreground hover:underline"
                        :aria-expanded="selfHostedSetup === account.type"
                        aria-controls="self-hosted-setup"
                        @click="toggleSelfHosted(account.type)"
                      >
                        {{ selfHostedSetup === account.type ? t('common.close') : isSignedInAccount(account) ? t('commandPalette.group.settings') : t('common.login') }}
                      </button>
                    </div>
                    <div
                      v-if="substackSetupOpen && substackSetupUrl && category.accounts.some(account => account.type === 'substack')"
                      id="substack-setup"
                      class="rounded-md border p-3 sm:col-span-2"
                    >
                      <iframe
                        id="substack-setup-frame"
                        :src="substackSetupUrl.href"
                        title="Substack"
                        referrerpolicy="no-referrer"
                        class="block w-full rounded-md border-0"
                        :style="{ height: `${substackFormHeight}px` }"
                        @load="initializeSubstackFrame"
                      />
                    </div>
                    <div
                      v-if="selfHostedSetupUrl && category.accounts.some(account => account.type === selfHostedSetup)"
                      id="self-hosted-setup"
                      class="rounded-md border p-3 sm:col-span-2"
                    >
                      <iframe
                        id="self-hosted-setup-frame"
                        :key="selfHostedSetupUrl.href"
                        :src="selfHostedSetupUrl.href"
                        :title="selfHostedSetup === 'halo' ? 'Halo' : 'WordPress'"
                        referrerpolicy="no-referrer"
                        class="block w-full rounded-md border-0"
                        :style="{ height: `${selfHostedFormHeight}px` }"
                        @load="initializeSelfHostedFrame"
                      />
                    </div>
                    <div
                      v-if="category.accounts.some(account => account.type === 'devto')"
                      v-show="devtoGuideOpen"
                      id="devto-setup"
                      class="space-y-2 rounded-md border p-3 text-sm sm:col-span-2"
                    >
                      <ol class="list-decimal space-y-2 pl-5">
                        <li>
                          {{ t('postInfo.devtoCreateKey') }}
                          <a
                            href="https://dev.to/settings/extensions"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="ml-1 font-medium text-primary underline"
                          >
                            {{ t('postInfo.devtoOpenSettings') }}
                          </a>
                        </li>
                        <li>{{ t('postInfo.devtoPasteKey') }}</li>
                      </ol>
                      <iframe
                        v-if="devtoSetupUrl"
                        id="devto-key-frame"
                        :src="devtoSetupUrl.href"
                        :title="t('postInfo.devtoKeyForm')"
                        referrerpolicy="origin"
                        class="block w-full rounded-md border-0"
                        :style="{ height: `${devtoFormHeight}px` }"
                      />
                      <p v-else class="text-sm text-muted-foreground">
                        {{ t('postInfo.devtoUpdateExtension') }}
                      </p>
                      <p v-if="isCheckingDevto" role="status" class="text-xs text-muted-foreground">
                        {{ t('postInfo.checking') }}
                      </p>
                      <p v-else-if="devtoAccount?.loggedIn" role="status" class="text-xs text-muted-foreground">
                        {{ t('postInfo.devtoReady') }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">
            {{ t('common.cancel') }}
          </Button>
          <Button :disabled="!allowPost" @click="post">
            {{ t('common.confirm') }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="thumbPreviewVisible">
      <DialogContent class="!max-w-[80vw] !w-fit">
        <DialogHeader>
          <DialogTitle>{{ t('postInfo.coverPreview') }}</DialogTitle>
          <DialogDescription class="sr-only">
            {{ t('postInfo.coverPreviewAlt') }}
          </DialogDescription>
        </DialogHeader>
        <div class="flex items-center justify-center p-2">
          <img
            :src="form.thumb"
            :alt="t('postInfo.coverPreviewAlt')"
            class="max-h-[70vh] max-w-full rounded-md object-contain"
            @load="($event.target as HTMLImageElement).style.removeProperty('display')"
            @error="($event.target as HTMLImageElement).style.display = 'none'"
          >
        </div>
      </DialogContent>
    </Dialog>

    <PostTaskDialog v-model:open="postTaskDialogVisible" :post="form" />
  </div>
</template>
