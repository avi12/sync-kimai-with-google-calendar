/**
 * Represents a team membership.
 */
export interface TeamMembership {
  /**
   * The team.
   */
  team: Team;
  /**
   * Whether the user is a team lead.
   */
  teamlead: boolean;
}

/**
 * Represents a team member.
 */
export interface TeamMember {
  /**
   * The user.
   */
  user: User;
  /**
   * Whether the user is a team lead.
   */
  teamlead: boolean;
}

/**
 * Represents a collection of teams.
 */
export interface TeamCollection {
  /**
   * The internal ID of the team.
   */
  id: number;
  /**
   * The name of the team.
   */
  name: string;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents a team.
 */
export interface Team {
  /**
   * The team lead.
   */
  teamlead: User;
  /**
   * Returns all users in the team, both teamlead and normal member.
   */
  users: User[];
  /**
   * The internal ID of the team.
   */
  id: number;
  /**
   * The name of the team.
   */
  name: string;
  /**
   * All team member (including team leads).
   */
  members: TeamMember[];
  /**
   * Customers assigned to the team.
   */
  customers: Customer[];
  /**
   * Projects assigned to the team.
   */
  projects: Project[];
  /**
   * Activities assigned to the team.
   */
  activities: Activity[];
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for editing a team.
 */
export interface TeamEditForm {
  /**
   * The name of the team.
   */
  name: string;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color: string;
  /**
   * All team members.
   */
  members: {
    /**
     * The user ID.
     */
    user: number;
    /**
     * Whether the user is a teamlead.
     */
    teamlead: boolean;
  }[];
}

/**
 * Represents a collection of users.
 */
export interface UserCollection {
  /**
   * The internal ID of the user.
   */
  id: number;
  /**
   * The user alias will be displayed in the frontend instead of the username.
   */
  alias: string;
  /**
   * The username.
   */
  username: string;
  /**
   * The account number.
   */
  accountNumber: string;
  /**
   * Whether the user is enabled.
   */
  enabled: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents a user entity.
 */
export interface UserEntity {
  /**
   * The language of the user.
   */
  language: string;
  /**
   * The timezone of the user.
   */
  timezone: string;
  /**
   * Read-only list of of all visible user preferences.
   */
  preferences: UserPreference[];
  /**
   * List of all teams, this user is part of.
   */
  teams: Team[];
  /**
   * The internal ID of the user.
   */
  id: number;
  /**
   * The user alias will be displayed in the frontend instead of the username.
   */
  alias: string;
  /**
   * An additional title for the user, like the Job position or Department.
   */
  title: string;
  /**
   * URL to the user avatar, will be auto-generated if empty.
   */
  avatar: string;
  /**
   * The team membership of the user.
   */
  memberships: TeamMembership;
  /**
   * The username.
   */
  username: string;
  /**
   * The account number.
   */
  accountNumber: string;
  /**
   * Whether the user is enabled.
   */
  enabled: boolean;
  /**
   * List of all role names.
   */
  roles: string[];
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents a user preference.
 */
export interface UserPreference {
  /**
   * The name of the preference.
   */
  name: string;
  /**
   * The value of the preference.
   */
  value: string;
}

/**
 * Represents a user.
 */
export interface User {
  /**
   * The internal ID of the user.
   */
  id: number;
  /**
   * The user alias will be displayed in the frontend instead of the username.
   */
  alias: string;
  /**
   * The username.
   */
  username: string;
  /**
   * The account number.
   */
  accountNumber: string;
  /**
   * Whether the user is enabled.
   */
  enabled: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for editing a user.
 */
export interface UserEditForm {
  /**
   * The user alias.
   */
  alias: string;
  /**
   * An additional title for the user.
   */
  title: string;
  /**
   * The account number.
   */
  accountNumber: string;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color: string;
  /**
   * The email address.
   */
  email: string;
  /**
   * The language.
   */
  language: string;
  /**
   * The timezone.
   */
  timezone: string;
  /**
   * Whether the user is enabled.
   */
  enabled: boolean;
  /**
   * The roles of the user.
   */
  roles: ("ROLE_TEAMLEAD" | "ROLE_ADMIN" | "ROLE_SUPER_ADMIN")[];
}

/**
 * Represents the form for creating a user.
 */
export interface UserCreateForm {
  /**
   * The username.
   */
  username: string;
  /**
   * The user alias.
   */
  alias: string;
  /**
   * An additional title for the user.
   */
  title: string;
  /**
   * The account number.
   */
  accountNumber: string;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color: string;
  /**
   * The email address.
   */
  email: string;
  /**
   * The language.
   */
  language: string;
  /**
   * The timezone.
   */
  timezone: string;
  /**
   * Whether the user is enabled.
   */
  enabled: boolean;
  /**
   * The roles of the user.
   */
  roles: ("ROLE_TEAMLEAD" | "ROLE_ADMIN" | "ROLE_SUPER_ADMIN")[];
  /**
   * Plain text password.
   */
  plainPassword?: string;
  /**
   * Plain API token.
   */
  plainApiToken?: string;
}

/**
 * Represents an expanded timesheet collection.
 */
export interface TimesheetCollectionExpanded {
  /**
   * The user ID.
   */
  user: number;
  /**
   * The tags associated with the timesheet.
   */
  tags: string[];
  /**
   * The internal ID of the timesheet.
   */
  id: number;
  /**
   * The start time of the timesheet.
   */
  begin: string;
  /**
   * The end time of the timesheet.
   */
  end: string;
  /**
   * The duration of the timesheet in seconds.
   */
  duration: number;
  /**
   * The activity associated with the timesheet.
   */
  activity: ActivityExpanded;
  /**
   * The project associated with the timesheet.
   */
  project: ProjectExpanded;
  /**
   * The description of the timesheet.
   */
  description: string;
  /**
   * The rate of the timesheet.
   */
  rate: number;
  /**
   * The internal rate of the timesheet.
   */
  internalRate: number;
  /**
   * Whether the timesheet is exported.
   */
  exported: boolean;
  /**
   * Whether the timesheet is billable.
   */
  billable: boolean;
  /**
   * All visible meta (custom) fields registered with this timesheet.
   */
  metaFields: TimesheetMeta[];
}

/**
 * Represents a timesheet entity.
 */
export interface TimesheetEntity {
  /**
   * The activity ID.
   */
  activity: number;
  /**
   * The project ID.
   */
  project: number;
  /**
   * The user ID.
   */
  user: number;
  /**
   * The tags associated with the timesheet.
   */
  tags: string[];
  /**
   * The internal ID of the timesheet.
   */
  id: number;
  /**
   * The start time of the timesheet.
   */
  begin: string;
  /**
   * The end time of the timesheet.
   */
  end: string;
  /**
   * The duration of the timesheet in seconds.
   */
  duration: number;
  /**
   * The description of the timesheet.
   */
  description: string;
  /**
   * The rate of the timesheet.
   */
  rate: number;
  /**
   * The internal rate of the timesheet.
   */
  internalRate: number;
  /**
   * The fixed rate of the timesheet.
   */
  fixedRate: number;
  /**
   * The hourly rate of the timesheet.
   */
  hourlyRate: number;
  /**
   * Whether the timesheet is exported.
   */
  exported: boolean;
  /**
   * Whether the timesheet is billable.
   */
  billable: boolean;
  /**
   * All visible meta (custom) fields registered with this timesheet.
   */
  metaFields: TimesheetMeta[];
}

/**
 * Represents the form for editing a timesheet.
 */
export interface TimesheetEditForm {
  /**
   * The start time of the timesheet.
   * @example 2025-09-13T18:33:23
   */
  begin: string;
  /**
   * The end time of the timesheet.
   * @example 2025-09-13T18:33:23
   */
  end?: string;
  /**
   * The project ID.
   */
  project: number;
  /**
   * The activity ID.
   */
  activity: number;
  /**
   * The description of the timesheet.
   */
  description?: string;
  /**
   * The fixed rate of the timesheet.
   */
  fixedRate?: number;
  /**
   * The hourly rate of the timesheet.
   */
  hourlyRate?: number;
  /**
   * The user ID.
   */
  user?: number;
  /**
   * Whether the timesheet is exported.
   */
  exported?: boolean;
  /**
   * Whether the timesheet is billable.
   */
  billable?: boolean;
  /**
   * Comma separated list of tags.
   */
  tags?: string;
}

/**
 * Represents a tag entity.
 */
export interface TagEntity {
  /**
   * The internal ID of the tag.
   */
  id: number;
  /**
   * The name of the tag.
   */
  name: string;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for editing a tag.
 */
export interface TagEditForm {
  /**
   * The tag name (forbidden character: comma).
   */
  name: string;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color?: string;
}

/**
 * Represents a collection of activities.
 */
export interface ActivityCollection {
  /**
   * The parent title.
   */
  parentTitle: string;
  /**
   * The project ID.
   */
  project: number;
  /**
   * The internal ID of the activity.
   */
  id: number;
  /**
   * The name of this activity.
   */
  name: string;
  /**
   * The description of this activity.
   */
  comment: string;
  /**
   * Whether this activity is visible and can be used for timesheets.
   */
  visible: boolean;
  /**
   * Whether this activity is billable.
   */
  billable: boolean;
  /**
   * All visible meta (custom) fields registered with this activity.
   */
  metaFields: ActivityMeta[];
  /**
   * If no team is assigned, everyone can access the activity.
   */
  teams: Team[];
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for an activity rate.
 */
export interface ActivityRateForm {
  /**
   * The user ID.
   */
  user?: number;
  /**
   * The rate (eg. 10.5).
   */
  rate: number;
  /**
   * The internal rate (eg. 10.0 or 10).
   */
  internalRate?: number;
  /**
   * If "true" each time record gets the same rate, regardless of its duration.
   */
  isFixed?: boolean;
}

/**
 * Represents an activity rate.
 */
export interface ActivityRate {
  /**
   * The internal ID of the rate.
   */
  id: number;
  /**
   * The user associated with the rate.
   */
  user: User;
  /**
   * The rate.
   */
  rate: number;
  /**
   * The internal rate.
   */
  internalRate: number;
  /**
   * Whether the rate is fixed.
   */
  isFixed: boolean;
}

/**
 * Represents an expanded activity.
 */
export interface ActivityExpanded {
  /**
   * The internal ID of the activity.
   */
  id: number;
  /**
   * The project associated with the activity.
   */
  project: Project;
  /**
   * The name of this activity.
   */
  name: string;
  /**
   * The description of this activity.
   */
  comment: string;
  /**
   * Whether this activity is visible and can be used for timesheets.
   */
  visible: boolean;
  /**
   * Whether this activity is billable.
   */
  billable: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents an activity.
 */
export interface Activity {
  /**
   * The project ID.
   */
  project: number;
  /**
   * The internal ID of the activity.
   */
  id: number;
  /**
   * The name of this activity.
   */
  name: string;
  /**
   * The description of this activity.
   */
  comment: string;
  /**
   * Whether this activity is visible and can be used for timesheets.
   */
  visible: boolean;
  /**
   * Whether this activity is billable.
   */
  billable: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents an activity entity.
 */
export interface ActivityEntity {
  /**
   * The parent title.
   */
  parentTitle: string;
  /**
   * The project ID.
   */
  project: number;
  /**
   * The internal ID of the activity.
   */
  id: number;
  /**
   * The name of this activity.
   */
  name: string;
  /**
   * The description of this activity.
   */
  comment: string;
  /**
   * Whether this activity is visible and can be used for timesheets.
   */
  visible: boolean;
  /**
   * Whether this activity is billable.
   */
  billable: boolean;
  /**
   * All visible meta (custom) fields registered with this activity.
   */
  metaFields: ActivityMeta[];
  /**
   * If no team is assigned, everyone can access the activity.
   */
  teams: Team[];
  /**
   * The total monetary budget, will be zero if unconfigured.
   */
  budget: number;
  /**
   * The time budget in seconds, will be zero if unconfigured.
   */
  timeBudget: number;
  /**
   * The type of budget: - null = default / full time - month = monthly budget
   */
  budgetType: string;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for editing an activity.
 */
export interface ActivityEditForm {
  /**
   * The name of the activity.
   */
  name: string;
  /**
   * The description of the activity.
   */
  comment?: string;
  /**
   * The invoice text for the activity.
   */
  invoiceText?: string;
  /**
   * The project ID.
   */
  project?: number;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color?: string;
  /**
   * Whether the activity is visible.
   */
  visible?: boolean;
  /**
   * Whether the activity is billable.
   */
  billable?: boolean;
}

/**
 * Represents a collection of projects.
 */
export interface ProjectCollection {
  /**
   * The parent title.
   */
  parentTitle: string;
  /**
   * The customer ID.
   */
  customer: number;
  /**
   * The internal ID of the project.
   */
  id: number;
  /**
   * The name of the project.
   */
  name: string;
  /**
   * The start date of the project.
   */
  start: string;
  /**
   * The end date of the project.
   */
  end: string;
  /**
   * The description of the project.
   */
  comment: string;
  /**
   * Whether the project is visible.
   */
  visible: boolean;
  /**
   * Whether the project is billable.
   */
  billable: boolean;
  /**
   * All visible meta (custom) fields registered with this project.
   */
  metaFields: ProjectMeta[];
  /**
   * If no team is assigned, everyone can access the project (also depends on the teams of the customer).
   */
  teams: Team[];
  /**
   * Whether this project allows booking of global activities.
   */
  globalActivities: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for a project rate.
 */
export interface ProjectRateForm {
  /**
   * The user ID.
   */
  user?: number;
  /**
   * The rate (eg. 10.5).
   */
  rate: number;
  /**
   * The internal rate (eg. 10.0 or 10).
   */
  internalRate?: number;
  /**
   * If "true" each time record gets the same rate, regardless of its duration.
   */
  isFixed?: boolean;
}

/**
 * Represents a project rate.
 */
export interface ProjectRate {
  /**
   * The internal ID of the rate.
   */
  id: number;
  /**
   * The user associated with the rate.
   */
  user: User;
  /**
   * The rate.
   */
  rate: number;
  /**
   * The internal rate.
   */
  internalRate: number;
  /**
   * Whether the rate is fixed.
   */
  isFixed: boolean;
}

/**
 * Represents an expanded project.
 */
export interface ProjectExpanded {
  /**
   * The internal ID of the project.
   */
  id: number;
  /**
   * The customer associated with the project.
   */
  customer: Customer;
  /**
   * The name of the project.
   */
  name: string;
  /**
   * The description of the project.
   */
  comment: string;
  /**
   * Whether the project is visible.
   */
  visible: boolean;
  /**
   * Whether the project is billable.
   */
  billable: boolean;
  /**
   * Whether this project allows booking of global activities.
   */
  globalActivities: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents a project.
 */
export interface Project {
  /**
   * The customer ID.
   */
  customer: number;
  /**
   * The internal ID of the project.
   */
  id: number;
  /**
   * The name of the project.
   */
  name: string;
  /**
   * The description of the project.
   */
  comment: string;
  /**
   * Whether the project is visible.
   */
  visible: boolean;
  /**
   * Whether the project is billable.
   */
  billable: boolean;
  /**
   * Whether this project allows booking of global activities.
   */
  globalActivities: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents a project entity.
 */
export interface ProjectEntity {
  /**
   * The parent title.
   */
  parentTitle: string;
  /**
   * The customer ID.
   */
  customer: number;
  /**
   * The internal ID of the project.
   */
  id: number;
  /**
   * The name of the project.
   */
  name: string;
  /**
   * The project order number.
   */
  orderNumber: string;
  /**
   * The project order date.
   */
  orderDate: string;
  /**
   * The start date of the project.
   */
  start: string;
  /**
   * The end date of the project.
   */
  end: string;
  /**
   * The description of the project.
   */
  comment: string;
  /**
   * Whether the project is visible.
   */
  visible: boolean;
  /**
   * Whether the project is billable.
   */
  billable: boolean;
  /**
   * All visible meta (custom) fields registered with this project.
   */
  metaFields: ProjectMeta[];
  /**
   * If no team is assigned, everyone can access the project (also depends on the teams of the customer).
   */
  teams: Team[];
  /**
   * Whether this project allows booking of global activities.
   */
  globalActivities: boolean;
  /**
   * The total monetary budget, will be zero if unconfigured.
   */
  budget: number;
  /**
   * The time budget in seconds, will be zero if unconfigured.
   */
  timeBudget: number;
  /**
   * The type of budget: - null = default / full time - month = monthly budget
   */
  budgetType: string;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for editing a project.
 */
export interface ProjectEditForm {
  /**
   * The name of the project.
   */
  name: string;
  /**
   * The customer ID.
   */
  customer: number;
  /**
   * The description of the project.
   */
  comment?: string;
  /**
   * The invoice text for the project.
   */
  invoiceText?: string;
  /**
   * The project order number.
   */
  orderNumber?: string;
  /**
   * The project order date.
   * @example 2025-09-13T18:33:23
   */
  orderDate?: string;
  /**
   * The start date of the project.
   * @example 2025-09-13T18:33:23
   */
  start?: string;
  /**
   * The end date of the project.
   * @example 2025-09-13T18:33:23
   */
  end?: string;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color?: string;
  /**
   * Whether the project is visible.
   */
  visible?: boolean;
  /**
   * Whether the project is billable.
   */
  billable?: boolean;
  /**
   * Whether this project allows booking of global activities.
   */
  globalActivities?: boolean;
}

/**
 * Represents a collection of customers.
 */
export interface CustomerCollection {
  /**
   * The internal ID of the customer.
   */
  id: number;
  /**
   * The name of the customer.
   */
  name: string;
  /**
   * The number of the customer.
   */
  number: string;
  /**
   * The description of the customer.
   */
  comment: string;
  /**
   * Whether the customer is visible.
   */
  visible: boolean;
  /**
   * Whether the customer is billable.
   */
  billable: boolean;
  /**
   * The currency of the customer.
   */
  currency: string;
  /**
   * All visible meta (custom) fields registered with this customer.
   */
  metaFields: CustomerMeta[];
  /**
   * If no team is assigned, everyone can access the customer.
   */
  teams: Team[];
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for a customer rate.
 */
export interface CustomerRateForm {
  /**
   * The user ID.
   */
  user?: number;
  /**
   * The rate (eg. 10.5).
   */
  rate: number;
  /**
   * The internal rate (eg. 10.0 or 10).
   */
  internalRate?: number;
  /**
   * If "true" each time record gets the same rate, regardless of its duration.
   */
  isFixed?: boolean;
}

/**
 * Represents a customer rate.
 */
export interface CustomerRate {
  /**
   * The internal ID of the rate.
   */
  id: number;
  /**
   * The user associated with the rate.
   */
  user: User;
  /**
   * The rate.
   */
  rate: number;
  /**
   * The internal rate.
   */
  internalRate: number;
  /**
   * Whether the rate is fixed.
   */
  isFixed: boolean;
}

/**
 * Represents a customer.
 */
export interface Customer {
  /**
   * The internal ID of the customer.
   */
  id: number;
  /**
   * The name of the customer.
   */
  name: string;
  /**
   * The number of the customer.
   */
  number: string;
  /**
   * The description of the customer.
   */
  comment: string;
  /**
   * Whether the customer is visible.
   */
  visible: boolean;
  /**
   * Whether the customer is billable.
   */
  billable: boolean;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents a customer entity.
 */
export interface CustomerEntity {
  /**
   * The internal ID of the customer.
   */
  id: number;
  /**
   * The name of the customer.
   */
  name: string;
  /**
   * The number of the customer.
   */
  number: string;
  /**
   * The description of the customer.
   */
  comment: string;
  /**
   * Whether the customer is visible.
   */
  visible: boolean;
  /**
   * Whether the customer is billable.
   */
  billable: boolean;
  /**
   * The company of the customer.
   */
  company: string;
  /**
   * The VAT ID of the customer.
   */
  vatId: string;
  /**
   * The contact of the customer.
   */
  contact: string;
  /**
   * The address of the customer.
   */
  address: string;
  /**
   * The country of the customer.
   */
  country: string;
  /**
   * The currency of the customer.
   */
  currency: string;
  /**
   * The phone number of the customer.
   */
  phone: string;
  /**
   * The fax number of the customer.
   */
  fax: string;
  /**
   * The mobile number of the customer.
   */
  mobile: string;
  /**
   * The email address of the customer.
   */
  email: string;
  /**
   * The homepage of the customer.
   */
  homepage: string;
  /**
   * The timezone of the customer.
   */
  timezone: string;
  /**
   * All visible meta (custom) fields registered with this customer.
   */
  metaFields: CustomerMeta[];
  /**
   * If no team is assigned, everyone can access the customer.
   */
  teams: Team[];
  /**
   * The total monetary budget, will be zero if unconfigured.
   */
  budget: number;
  /**
   * The time budget in seconds, will be zero if unconfigured.
   */
  timeBudget: number;
  /**
   * The type of budget: - null = default / full time - month = monthly budget
   */
  budgetType: string;
  /**
   * The assigned color in HTML hex format, eg. #dd1d00.
   */
  color: string;
}

/**
 * Represents the form for editing a customer.
 */
export interface CustomerEditForm {
  /**
   * The name of the customer.
   */
  name: string;
  /**
   * The country of the customer.
   */
  country: string;
  /**
   * The currency of the customer.
   */
  currency: string;
  /**
   * The timezone of the customer.
   */
  timezone: string;
  /**
   * The number of the customer.
   */
  number?: string;
  /**
   * The description of the customer.
   */
  comment?: string;
  /**
   * The company of the customer.
   */
  company?: string;
  /**
   * The VAT ID of the customer.
   */
  vatId?: string;
  /**
   * The contact of the customer.
   */
  contact?: string;
  /**
   * The address of the customer.
   */
  address?: string;
  /**
   * The phone number of the customer.
   */
  phone?: string;
  /**
   * The fax number of the customer.
   */
  fax?: string;
  /**
   * The mobile number of the customer.
   */
  mobile?: string;
  /**
   * The email address of the customer.
   */
  email?: string;
  /**
   * The homepage of the customer.
   */
  homepage?: string;
  /**
   * The hexadecimal color code (default: #d2d6de).
   */
  color?: string;
  /**
   * Whether the customer is visible.
   */
  visible?: boolean;
  /**
   * Whether the customer is billable.
   */
  billable?: boolean;
}

/**
 * Represents the i18n configuration.
 */
export interface I18nConfig {
  /**
   * Format used for toolbar queries.
   */
  formDate: string;
  /**
   * Format used to display date-time values (see PHP function date_format).
   */
  dateTime: string;
  /**
   * Format used to display date values (see PHP function date_format).
   */
  date: string;
  /**
   * Format used to display times (see PHP function date_format).
   */
  time: string;
  /**
   * Format used to display durations (replace: %h with hours, %m with minutes, %s with seconds).
   */
  duration: string;
  /**
   * Whether a twenty-four hour format is used (true) or 12-hours AM/PM format (false).
   */
  is24hours: boolean;
  /**
   * The current time of the user.
   */
  now: string;
}

/**
 * Represents the timesheet configuration.
 */
export interface TimesheetConfig {
  /**
   * The time-tracking mode, see also: https://www.kimai.org/documentation/timesheet.html#tracking-modes
   */
  trackingMode: string;
  /**
   * Default begin datetime in PHP format.
   */
  defaultBeginTime: string;
  /**
   * How many running timesheets a user is allowed to have at the same time.
   */
  activeEntriesHardLimit: number;
  /**
   * How many running timesheets a user is allowed before a warning is shown.
   */
  activeEntriesSoftLimit: number;
  /**
   * Whether entries for future times are allowed.
   */
  isAllowFutureTimes: boolean;
  /**
   * Whether overlapping entries are allowed.
   */
  isAllowOverlapping: boolean;
}

/**
 * Represents the version information.
 */
export interface Version {
  /**
   * Kimai Version, eg. "1.14".
   */
  version: string;
  /**
   * Kimai Version as integer, eg. 11400. Follows the same logic as PHP_VERSION_ID, see https://www.php.net/manual/de/function.phpversion.php
   */
  versionId: number;
  /**
   * Candidate: either "prod" or "dev".
   */
  candidate: string;
  /**
   * Full version including status, eg: "1.9-prod".
   */
  semver: string;
  /**
   * The version name.
   */
  name: string;
  /**
   * A full copyright notice.
   */
  copyright: string;
}

/**
 * Represents a plugin.
 */
export interface Plugin {
  /**
   * The plugin name, eg. "ExpensesBundle".
   */
  name: string;
  /**
   * The plugin version, eg. "1.14".
   */
  version: string;
}

/**
 * Represents a timesheet meta field.
 */
export interface TimesheetMeta {
  /**
   * Name of the meta (custom) field.
   */
  name: string;
  /**
   * Value of the meta (custom) field.
   */
  value: string;
}

/**
 * Represents an activity meta field.
 */
export interface ActivityMeta {
  /**
   * Name of the meta (custom) field.
   */
  name: string;
  /**
   * Value of the meta (custom) field.
   */
  value: string;
}

/**
 * Represents a project meta field.
 */
export interface ProjectMeta {
  /**
   * Name of the meta (custom) field.
   */
  name: string;
  /**
   * Value of the meta (custom) field.
   */
  value: string;
}

/**
 * Represents a customer meta field.
 */
export interface CustomerMeta {
  /**
   * Name of the meta (custom) field.
   */
  name: string;
  /**
   * Value of the meta (custom) field.
   */
  value: string;
}

export interface GetActivitiesParams {
  project?: string;
  projects?: string;
  visible?: "1" | "2" | "3";
  globals?: "true";
  globalsFirst?: "true" | "false";
  orderBy?: "id" | "name" | "project";
  order?: "ASC" | "DESC";
  term?: string;
}

export interface GetProjectsParams {
  customer?: string;
  customers?: string;
  visible?: string;
  start?: string;
  end?: string;
  ignoreDates?: "1";
  globalActivities?: "0" | "1";
  order?: "ASC" | "DESC";
  orderBy?: "id" | "name" | "customer";
  term?: string;
}

export interface GetTimesheetsParams {
  user?: string;
  customer?: string;
  customers?: string;
  project?: string;
  projects?: string;
  activity?: string;
  activities?: string;
  page?: string;
  size?: string;
  tags?: string;
  orderBy?: "id" | "begin" | "end" | "rate";
  order?: "ASC" | "DESC";
  begin?: string;
  end?: string;
  exported?: "0" | "1";
  active?: "0" | "1";
  billable?: "0" | "1";
  full?: "true";
  term?: string;
  modified_after?: string;
}

export interface GetRecentTimesheetsParams {
  user?: string;
  begin?: string;
  size?: string;
}

export interface GetCustomersParams {
  visible?: "1" | "2" | "3";
  order?: "ASC" | "DESC";
  orderBy?: "id" | "name";
  term?: string;
}
