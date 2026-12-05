import type * as React from 'react';
type Tone = 'neutral' | 'info' | 'attention' | 'positive' | 'negative';
export interface IconProps extends React.SVGProps<SVGSVGElement> { name: string; size?: number; strokeWidth?: number; title?: string }
export declare function Icon(props: IconProps): React.ReactElement;
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: string; iconRight?: string; loading?: boolean; full?: boolean }
export declare function Button(props: ButtonProps): React.ReactElement;
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { icon: string; label: string; raised?: boolean }
export declare function IconButton(props: IconButtonProps): React.ReactElement;
export interface ContactActionsProps { phone?: string; whatsapp?: string; size?: 'sm' | 'md' | 'lg'; message?: string }
export declare function ContactActions(props: ContactActionsProps): React.ReactElement;
export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string; hint?: string; error?: string; prefix?: string; suffix?: string; multiline?: boolean }
export declare function TextField(props: TextFieldProps): React.ReactElement;
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { label: string; options: (string | { value: string; label: string })[]; hint?: string }
export declare function Select(props: SelectProps): React.ReactElement;
export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { selected?: boolean; count?: number }
export declare function Chip(props: ChipProps): React.ReactElement;
export interface SwitchProps { label: string; checked?: boolean; defaultChecked?: boolean; onChange?: (v: boolean) => void }
export declare function Switch(props: SwitchProps): React.ReactElement;
export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;
export interface StatusPillProps { tone?: Tone; children?: React.ReactNode; className?: string }
export declare function StatusPill(props: StatusPillProps): React.ReactElement;
export interface StepperProps { steps: string[]; current: number }
export declare function Stepper(props: StepperProps): React.ReactElement;
export interface PhoneCodeInputProps { step?: 'phone' | 'code'; prefix?: string; digits?: number; phone?: string; resendIn?: number; onSubmit?: (code: string) => void; onResend?: () => void }
export declare function PhoneCodeInput(props: PhoneCodeInputProps): React.ReactElement;
export interface SlotDay { id: string; dow: string; date: string; month: string; slots: { t: string; taken?: boolean }[] }
export interface SlotPickerProps { days: SlotDay[]; defaultValue?: { day?: string; slot?: string | null }; value?: { day?: string; slot?: string | null }; onChange?: (v: { day?: string; slot?: string | null }) => void }
export declare function SlotPicker(props: SlotPickerProps): React.ReactElement;
export interface ReasonChooserProps { legend?: string; options: { value: string; label: string; hint?: string }[]; name?: string; defaultValue?: string; onChange?: (v: string) => void }
export declare function ReasonChooser(props: ReasonChooserProps): React.ReactElement;
export interface MotifProps extends React.SVGProps<SVGSVGElement> { variant?: 'discs' | 'quarters'; palette?: string[] }
export declare function Motif(props: MotifProps): React.ReactElement;
export interface PropertyCardProps { photo?: string; title: string; district: string; city?: string; price: number; per?: string; beds?: number; baths?: number; area?: number; tag?: string; layout?: 'grid' | 'list'; favorite?: boolean; onFavorite?: (v: boolean) => void; onClick?: () => void }
export declare function PropertyCard(props: PropertyCardProps): React.ReactElement;
export interface SearchBarProps { segments?: { k: string; v: string }[]; onSearch?: () => void; onSegment?: (i: number) => void; compact?: boolean }
export declare function SearchBar(props: SearchBarProps): React.ReactElement;
export interface SheetProps { open?: boolean; variant?: 'sheet' | 'drawer' | 'modal'; title: string; footer?: React.ReactNode; onClose?: () => void; inline?: boolean; children?: React.ReactNode; style?: React.CSSProperties }
export declare function Sheet(props: SheetProps): React.ReactElement | null;
export interface FiltersDrawerProps { inline?: boolean; onClose?: () => void; count?: number; onApply?: () => void; onClear?: () => void; variant?: 'sheet' | 'drawer' }
export declare function FiltersDrawer(props: FiltersDrawerProps): React.ReactElement | null;
export interface PhotoGalleryProps { photos?: string[]; total?: number; onOpen?: () => void }
export declare function PhotoGallery(props: PhotoGalleryProps): React.ReactElement;
export interface DataTableColumn<T = any> { key: string; label: string; align?: 'left' | 'right'; num?: boolean; render?: (row: T) => React.ReactNode }
export interface DataTableProps<T = any> { columns: DataTableColumn<T>[]; rows: (T & { id?: string | number })[]; mode?: 'auto' | 'table' | 'cards'; onRowClick?: (row: T) => void; caption?: string }
export declare function DataTable(props: DataTableProps): React.ReactElement;
export interface VisitSummaryProps { property: string; district: string; day: string; month: string; time: string; agent: string; reference?: string; status: string; statusTone?: Tone; actions?: React.ReactNode }
export declare function VisitSummary(props: VisitSummaryProps): React.ReactElement;
export interface EmptyStateProps { title: string; text?: string; action?: React.ReactNode; variant?: 'discs' | 'quarters' }
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;
export interface OfflineBannerProps { pending?: number; online?: boolean }
export declare function OfflineBanner(props: OfflineBannerProps): React.ReactElement;
export interface ToastProps { tone?: 'neutral' | 'positive' | 'negative'; children?: React.ReactNode }
export declare function Toast(props: ToastProps): React.ReactElement;
export interface SkeletonProps { w?: number | string; h?: number | string; r?: number | string }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;
export interface TopBarProps { title: string; subtitle?: string; leading?: React.ReactNode; trailing?: React.ReactNode }
export declare function TopBar(props: TopBarProps): React.ReactElement;
export interface NavItem { id: string; label: string; icon: string; badge?: number; href?: string }
export interface SidebarProps { items: NavItem[]; active?: string; onSelect?: (id: string) => void; footer?: React.ReactNode }
export declare function Sidebar(props: SidebarProps): React.ReactElement;
export interface BottomBarProps { items: NavItem[]; active?: string; onSelect?: (id: string) => void }
export declare function BottomBar(props: BottomBarProps): React.ReactElement;
export interface SettingsNavProps { items: NavItem[]; active?: string; onSelect?: (id: string) => void }
export declare function SettingsNav(props: SettingsNavProps): React.ReactElement;
export interface PropertyFormProps { values?: Record<string, string>; errors?: Record<string, string> }
export declare function PropertyForm(props: PropertyFormProps): React.ReactElement;
type NodeAny = React.ReactNode;
export interface SystemPageProps { kind?: 'notfound'|'forbidden'|'error'|'maintenance'|'offline'|'payment'; code?: string; title: string; text?: string; detail?: NodeAny; actions?: NodeAny; inline?: boolean }
export declare function SystemPage(props: SystemPageProps): React.ReactElement;
export interface PasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>,'onChange'> { label?: string; showRules?: boolean; hint?: string; error?: string; onChange?: (v: string) => void }
export declare function PasswordField(props: PasswordFieldProps): React.ReactElement;
export interface AuthCardProps { title: string; subtitle?: string; children?: NodeAny; footer?: NodeAny; brand?: string; aside?: string }
export declare function AuthCard(props: AuthCardProps): React.ReactElement;
export interface LegalPageProps { title: string; updated?: string; sections: { id: string; title: string; body: string | string[] }[] }
export declare function LegalPage(props: LegalPageProps): React.ReactElement;
export interface ConsentBannerProps { categories?: { id: string; label: string; hint?: string; locked?: boolean }[]; expanded?: boolean; onAccept?: () => void; onRefuse?: () => void; onSave?: () => void }
export declare function ConsentBanner(props: ConsentBannerProps): React.ReactElement;
export interface InstallPromptProps { platform?: 'iphone'|'android'; onInstall?: () => void }
export declare function InstallPrompt(props: InstallPromptProps): React.ReactElement;
export interface PageHeaderProps { title: string; description?: string; breadcrumb?: string[]; actions?: NodeAny; tabs?: NodeAny }
export declare function PageHeader(props: PageHeaderProps): React.ReactElement;
export interface StatCardProps { label: string; value?: NodeAny; hint?: string; icon?: string; tone?: Tone; onClick?: () => void; loading?: boolean }
export declare function StatCard(props: StatCardProps): React.ReactElement;
export interface TabsProps { items: { id: string; label: string; count?: number }[]; value?: string; onChange?: (id: string) => void; label?: string }
export declare function Tabs(props: TabsProps): React.ReactElement;
export interface SegmentedControlProps { items: { id: string; label: string; icon?: string }[]; value?: string; onChange?: (id: string) => void; label?: string }
export declare function SegmentedControl(props: SegmentedControlProps): React.ReactElement;
export interface SearchFieldProps { placeholder?: string; value?: string; onChange?: (v: string) => void; onSearch?: (v: string) => void; label?: string }
export declare function SearchField(props: SearchFieldProps): React.ReactElement;
export interface PaginationProps { page?: number; total?: number; pageSize?: number; onChange?: (page: number) => void }
export declare function Pagination(props: PaginationProps): React.ReactElement;
export interface MenuItem { label?: string; icon?: string; danger?: boolean; divider?: boolean; onSelect?: () => void }
export interface MenuProps { items: MenuItem[]; label?: string; trigger?: NodeAny; defaultOpen?: boolean; align?: 'left'|'right' }
export declare function Menu(props: MenuProps): React.ReactElement;
export interface AvatarProps { name?: string; src?: string; size?: number; status?: 'online' }
export declare function Avatar(props: AvatarProps): React.ReactElement;
export interface BannerProps { tone?: Tone; title?: string; children?: NodeAny; action?: NodeAny; onClose?: () => void }
export declare function Banner(props: BannerProps): React.ReactElement;
export interface TimelineProps { items: { title: string; time: string; text?: string; by?: string; icon?: string; tone?: Tone }[] }
export declare function Timeline(props: TimelineProps): React.ReactElement;
export interface DescriptionListProps { items: { k: string; v: NodeAny }[]; columns?: number }
export declare function DescriptionList(props: DescriptionListProps): React.ReactElement;
export interface DeadlineTagProps { days: number }
export declare function DeadlineTag(props: DeadlineTagProps): React.ReactElement;
export interface NotificationItemProps { icon?: string; title: string; text?: string; time: string; unread?: boolean; action?: NodeAny; onClick?: () => void }
export declare function NotificationItem(props: NotificationItemProps): React.ReactElement;
export interface PermissionMatrixProps { roles: { id: string; label: string }[]; groups: { title: string; items: { id: string; label: string }[] }[]; value: Record<string, string[]>; base?: Record<string, string[]>; editable?: boolean }
export declare function PermissionMatrix(props: PermissionMatrixProps): React.ReactElement;
export interface CopyFieldProps { label?: string; value: string }
export declare function CopyField(props: CopyFieldProps): React.ReactElement;
export interface MessagePreviewProps { kind?: 'sms'|'email'; from?: string; subject?: string; body?: string; limit?: number }
export declare function MessagePreview(props: MessagePreviewProps): React.ReactElement;
export interface CalendarProps { month?: Date; value?: Date; onChange?: (d: Date) => void; isDisabled?: (d: Date) => boolean; marked?: Record<string, number>; today?: Date }
export declare function Calendar(props: CalendarProps): React.ReactElement;
export interface WeekCalendarProps { days: { id: string; dow: string; date: number | string; today?: boolean }[]; events: { day: string; from: string; to: string; title: string; sub?: string; tone?: Tone }[]; from?: number; to?: number; columns?: number; onEventClick?: (e: unknown) => void }
export declare function WeekCalendar(props: WeekCalendarProps): React.ReactElement;
export interface SiteHeaderProps { brand?: string; items?: { id: string; label: string }[]; active?: string; action?: NodeAny; onSelect?: (id: string) => void }
export declare function SiteHeader(props: SiteHeaderProps): React.ReactElement;
export interface SiteFooterProps { brand?: string; about?: string; links?: string[]; contact?: NodeAny }
export declare function SiteFooter(props: SiteFooterProps): React.ReactElement;
export interface HeroProps { eyebrow?: string; title: string; text?: string; children?: NodeAny }
export declare function Hero(props: HeroProps): React.ReactElement;
export interface BookingCardProps { price: number; per?: string; fee?: number; unavailable?: boolean; onBook?: () => void; onAsk?: () => void; sticky?: boolean }
export declare function BookingCard(props: BookingCardProps): React.ReactElement;
export interface PriceBreakdownProps { lines: { label: string; amount: number; hint?: string }[]; total: number; note?: string; policy?: string }
export declare function PriceBreakdown(props: PriceBreakdownProps): React.ReactElement;
export interface FeatureListProps { items: { label: string; icon?: string; off?: boolean }[]; columns?: number }
export declare function FeatureList(props: FeatureListProps): React.ReactElement;
export interface PhotoUploaderProps { items: { id: string | number; src?: string; state?: 'uploading'|'error'; progress?: number }[]; max?: number; onAdd?: () => void; onRemove?: (it: unknown) => void }
export declare function PhotoUploader(props: PhotoUploaderProps): React.ReactElement;
export interface ReorderListProps { items: { id: string; label: string; hint?: string }[]; onChange?: (items: unknown[]) => void }
export declare function ReorderList(props: ReorderListProps): React.ReactElement;
export interface FormSectionProps { title: string; description?: string; columns?: 1 | 2 | 3; children?: React.ReactNode }
export declare function FormSection(props: FormSectionProps): React.ReactElement;
export interface FormActionsProps { primaryLabel?: string; secondaryLabel?: string; destructiveLabel?: string; note?: string; dirty?: boolean; loading?: boolean; sticky?: boolean; onPrimary?: () => void; onSecondary?: () => void; onDestructive?: () => void }
export declare function FormActions(props: FormActionsProps): React.ReactElement;
export interface ChecklistCardProps { title?: string; items: { id: string; label: string; hint?: string; done?: boolean }[]; onSelect?: (item: unknown) => void }
export declare function ChecklistCard(props: ChecklistCardProps): React.ReactElement;
export interface VisitModeChooserProps { value?: 'contact' | 'free' | 'paid'; onChange?: (id: string) => void; disabled?: string[]; modes?: { id: string; title: string; text: string; icon: string }[] }
export declare function VisitModeChooser(props: VisitModeChooserProps): React.ReactElement;
export interface DetailHeaderProps { title: string; subtitle?: string; status?: { tone: Tone; label: string }; meta?: { label: string; value: string }[]; backLabel?: string; onBack?: () => void; actions?: NodeAny }
export declare function DetailHeader(props: DetailHeaderProps): React.ReactElement;
declare global { interface Window { DIA: { [K in 'Icon' | 'Button' | 'IconButton' | 'ContactActions' | 'TextField' | 'Select' | 'Chip' | 'Switch' | 'Checkbox' | 'StatusPill' | 'Stepper' | 'PhoneCodeInput' | 'SlotPicker' | 'ReasonChooser' | 'Motif' | 'PropertyCard' | 'SearchBar' | 'Sheet' | 'FiltersDrawer' | 'PhotoGallery' | 'DataTable' | 'VisitSummary' | 'EmptyState' | 'OfflineBanner' | 'Toast' | 'Skeleton' | 'TopBar' | 'Sidebar' | 'BottomBar' | 'SettingsNav' | 'PropertyForm' | 'SystemPage' | 'PasswordField' | 'AuthCard' | 'LegalPage' | 'ConsentBanner' | 'InstallPrompt' | 'PageHeader' | 'StatCard' | 'Tabs' | 'SegmentedControl' | 'SearchField' | 'Pagination' | 'Menu' | 'Avatar' | 'Banner' | 'Timeline' | 'DescriptionList' | 'DeadlineTag' | 'NotificationItem' | 'PermissionMatrix' | 'CopyField' | 'MessagePreview' | 'Calendar' | 'WeekCalendar' | 'SiteHeader' | 'SiteFooter' | 'Hero' | 'BookingCard' | 'PriceBreakdown' | 'FeatureList' | 'PhotoUploader' | 'ReorderList' | 'FormSection' | 'FormActions' | 'ChecklistCard' | 'VisitModeChooser' | 'DetailHeader']: any } } }
