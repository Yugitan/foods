import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import { Button } from './ui/button';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths } from 'date-fns';

interface DatePickerSheetProps {
  open: boolean;
  onClose: () => void;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export function DatePickerSheet({ open, onClose, selectedDate, onSelectDate }: DatePickerSheetProps) {
  const [currentMonth, setCurrentMonth] = useState(selectedDate);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // 计算开始的星期偏移
  const startDayOfWeek = monthStart.getDay();
  const emptyDays = Array(startDayOfWeek).fill(null);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleDateSelect = (date: Date) => {
    onSelectDate(date);
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="bottom"
        className="max-h-[70dvh] rounded-t-3xl border-[#6B8E6F]/20 p-0"
      >
        <div className="h-full flex flex-col">
          {/* 头部 */}
          <SheetHeader className="p-6 pb-4">
            <SheetDescription className="sr-only">
              选择查看饮食记录的日期
            </SheetDescription>
            <div className="flex items-center justify-between">
              <SheetTitle className="text-2xl font-bold text-foreground">
                选择日期
              </SheetTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handlePrevMonth}
                  className="size-10 rounded-xl hover:bg-primary/10"
                >
                  <ChevronLeft className="size-5" />
                </Button>
                <div className="min-w-[120px] text-center font-medium">
                  {format(currentMonth, 'yyyy年MM月')}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNextMonth}
                  className="size-10 rounded-xl hover:bg-primary/10"
                >
                  <ChevronRight className="size-5" />
                </Button>
              </div>
            </div>
          </SheetHeader>

          {/* 日历 */}
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {/* 星期标题 */}
            <div className="grid grid-cols-7 gap-2 mb-3">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* 日期格子 */}
            <div className="grid grid-cols-7 gap-2">
              {/* 空白占位 */}
              {emptyDays.map((_, index) => (
                <div key={`empty-${index}`} className="aspect-square" />
              ))}

              {/* 日期 */}
              {daysInMonth.map((date) => {
                const isSelected = isSameDay(date, selectedDate);
                const isCurrentDay = isToday(date);
                const isPastDate = date < new Date() && !isToday(date);

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleDateSelect(date)}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-primary text-white shadow-lg scale-110'
                        : isCurrentDay
                        ? 'bg-primary/20 text-primary font-bold'
                        : isPastDate
                        ? 'text-muted-foreground hover:bg-muted/50'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <span className="text-base">{format(date, 'd')}</span>
                    {isCurrentDay && !isSelected && (
                      <div className="size-1 rounded-full bg-primary mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 快捷选择 */}
            <div className="mt-6 space-y-2">
              <p className="text-sm font-medium text-muted-foreground mb-3">快捷选择</p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleDateSelect(new Date())}
                  className="rounded-xl border-2 border-primary/20 hover:bg-primary/10"
                >
                  今天
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    handleDateSelect(yesterday);
                  }}
                  className="rounded-xl border-2 border-[#6B8E6F]/20 hover:bg-muted"
                >
                  昨天
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    handleDateSelect(tomorrow);
                  }}
                  className="rounded-xl border-2 border-[#6B8E6F]/20 hover:bg-muted"
                >
                  明天
                </Button>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
