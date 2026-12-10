import GoalCrudRoute from "./GoalCrudRoute"
import ProjectCrudRoute from "./ProjectCrudRoute"
import BusinessPartnerCrudRoute from "./BusinessPartnerCrudRoute"
import ServiceCrudRoute from './ServiceCrudRoute'
import ServiceTransactionCrudRoute from './ServiceTransactionCrudRoute'
import ServicePaymentsRoute from './ServicePaymentsRoute'
import ContactCrudRoute from "./ContactCrudRoute"
import DelegateCrudRoute from './DelegateCrudRoute'

import TaskTypeCrudRoute from "./TaskTypeCrudRoute"
import TaskStatusCrudRoute from "./TaskStatusCrudRoute"
import SourceCrudRoute from "./SourceCrudRoute"
import ShoppingListRoute from './ShoppingListRoute'
import ShoppingItemCrudRoute from './ShoppingItemCrudRoute'
import TaskCrudRoute from "./TaskCrudRoute"
import TaskScheduleCrudRoute from "./TaskScheduleCrudRoute"
import InstructionCrudRoute from "./InstructionCrudRoute"
import PriorityCrudRoute from "./PriorityCrudRoute"
import ChatbotTaskRoute from "./ChatbotTaskRoute"
import KanbanTaskRoute from "./KanbanTaskRoute"
import ContactTypeCrudRoute from "./ContactTypeCrudRoute"

import AgentJobCrudRoute from "./AgentJobCrudRoute"
import AgentRoute from "./AgentRoute"
import CustomRoute from "./CustomRoute"
import AgentJobExecutionCrudRoute from "./AgentJobExecutionCrudRoute"
import MemoryCrudRoute from "./MemoryCrudRoute"
import MemoryTypeCrudRoute from "./MemoryTypeCrudRoute"
import PurposeCrudRoute from "./PurposeCrudRoute"
import LifeAreaCrudRoute from "./LifeAreaCrudRoute"
import HabitCrudRoute from "./HabitCrudRoute"
import HabitLogCrudRoute from "./HabitLogCrudRoute"
import DayPlanCrudRoute from "./DayPlanCrudRoute"

export const routes = [
  ...GoalCrudRoute,
  ...ProjectCrudRoute,
  ...BusinessPartnerCrudRoute,
  ...ServiceCrudRoute,
  ...ServiceTransactionCrudRoute,
  ...ServicePaymentsRoute,
  ...ContactCrudRoute,
  ...DelegateCrudRoute,
  ...TaskTypeCrudRoute,
  ...TaskStatusCrudRoute,
  ...SourceCrudRoute,
  ...ShoppingListRoute,
  ...ShoppingItemCrudRoute,
  ...TaskCrudRoute,
  ...TaskScheduleCrudRoute,
  ...InstructionCrudRoute,
  ...PriorityCrudRoute,
  ...ContactTypeCrudRoute,
  ...AgentRoute,
  ...AgentJobCrudRoute,
  ...AgentJobExecutionCrudRoute,
  ...MemoryCrudRoute,
  ...MemoryTypeCrudRoute,
  ...PurposeCrudRoute,
  ...LifeAreaCrudRoute,
  ...HabitCrudRoute,
  ...HabitLogCrudRoute,
  ...DayPlanCrudRoute,
  ...ChatbotTaskRoute,
  ...KanbanTaskRoute,
  ...CustomRoute
]

export default routes
