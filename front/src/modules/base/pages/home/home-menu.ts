import type {MenuItem} from '@/types/menu'

export type HomeShortcut = MenuItem & {link: {name: string}}
export interface HomeMenuGroup {
  id: string
  icon: string
  shortcuts: HomeShortcut[]
  initiallyOpen?: boolean
}

const defaultPinnedRoutes = [
  'TaskCrudPage',
  'ProjectCrudPage',
  'BusinessPartnerCrudPage',
  'ServiceCrudPage',
  'MemoryCrudPage',
  'DayPlanningPage',
]

const primaryGroups = [
  {
    id: 'daily',
    icon: 'mdi-calendar-check-outline',
    initiallyOpen: true,
    routes: [
      'TaskCrudPage', 'ProjectCrudPage', 'DayPlanningPage', 'DayPlanCrudPage',
      'KanbanTaskPage', 'CommandCenterPage', 'TaskDashboardPage', 'TaskScheduleCrudPage',
      'ShoppingListPage', 'HabitLogCrudPage',
    ],
  },
  {
    id: 'business',
    icon: 'mdi-handshake-outline',
    initiallyOpen: true,
    routes: [
      'BusinessPartnerCrudPage', 'ServiceCrudPage', 'ServicePaymentsPage',
      'ServiceTransactionCrudPage', 'ContactCrudPage', 'DelegateCrudPage',
    ],
  },
  {
    id: 'knowledge',
    icon: 'mdi-book-open-variant-outline',
    initiallyOpen: true,
    routes: ['MemoryCrudPage', 'InstructionCrudPage'],
  },
]

const otherGroups: Record<string, string> = {
  Horizonte: 'goals',
  AGENT: 'agents',
  Google: 'google',
  Meta: 'meta',
  Push: 'notifications',
  Config: 'configuration',
  admin: 'administration',
  info: 'information',
}

function buildHomeMenu(menu: MenuItem[], isGranted: (item: MenuItem) => boolean): HomeMenuGroup[] {
  const available = menu.filter(item => item.gallery && isGranted(item))
  const byRoute = new Map<string, HomeShortcut>()

  function add(item: MenuItem) {
    if (item.gallery && item.link && isGranted(item)) {
      byRoute.set(item.link.name, {...item, link: item.link})
    }
  }

  available.forEach(item => item.children ? item.children.forEach(add) : add(item))

  const groups: HomeMenuGroup[] = primaryGroups.map(({routes, ...group}) => ({
    ...group,
    shortcuts: routes.flatMap(route => {
      const shortcut = byRoute.get(route)
      byRoute.delete(route)
      return shortcut ? [shortcut] : []
    }),
  }))

  const secondary = Object.keys(otherGroups)
    .flatMap(text => available.filter(item => item.text === text))
  const remaining = available.filter(item => !secondary.includes(item))

  for (const item of [...secondary, ...remaining]) {
    if (!item.children) continue
    groups.push({
      id: otherGroups[item.text] ?? item.text,
      icon: item.icon,
      shortcuts: item.children.flatMap(child => {
        const route = child.link?.name
        const shortcut = route && child.gallery && isGranted(child) && byRoute.get(route)
        if (!shortcut) return []
        byRoute.delete(route)
        return [shortcut]
      }),
    })
  }

  if (byRoute.size) {
    groups.push({id: 'other', icon: 'mdi-apps', shortcuts: [...byRoute.values()]})
  }

  return groups.filter(group => group.shortcuts.length)
}

export {buildHomeMenu, defaultPinnedRoutes}
