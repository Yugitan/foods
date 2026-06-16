import { useState } from 'react';
import { View, Text, Button } from '@tarojs/components';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isToday,
  isSameDay,
  addMonths,
  subMonths
} from 'date-fns';
import { BottomSheet } from './Modal';
import { Icon } from './icons';
import './DatePickerSheet.scss';

interface DatePickerSheetProps {
  open: boolean;
  onClose: () => void;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function DatePickerSheet({
  open,
  onClose,
  selectedDate,
  onSelectDate
}: DatePickerSheetProps) {
  const [currentMonth, setCurrentMonth] = useState(selectedDate);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const emptyDays = Array(monthStart.getDay()).fill(null);

  const handleDateSelect = (date: Date) => {
    onSelectDate(date);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} className="date-picker-sheet">
      <View className="date-picker-header">
        <Text className="date-picker-title">选择日期</Text>
        <View className="month-nav">
          <View className="nav-btn" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <Icon name="chevron-left" size={36} />
          </View>
          <Text className="month-label">{format(currentMonth, 'yyyy年MM月')}</Text>
          <View className="nav-btn" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <Icon name="chevron-right" size={36} />
          </View>
        </View>
      </View>

      <View className="calendar-body">
        <View className="week-row">
          {WEEK_DAYS.map((day) => (
            <Text key={day} className="week-cell text-muted">
              {day}
            </Text>
          ))}
        </View>

        <View className="days-grid">
          {emptyDays.map((_, index) => (
            <View key={`empty-${index}`} className="day-cell empty" />
          ))}
          {daysInMonth.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isCurrentDay = isToday(date);
            const isPastDate = date < new Date() && !isToday(date);

            return (
              <View
                key={date.toISOString()}
                className={`day-cell ${isSelected ? 'selected' : ''} ${isCurrentDay && !isSelected ? 'today' : ''} ${isPastDate ? 'past' : ''}`}
                onClick={() => handleDateSelect(date)}
              >
                <Text>{format(date, 'd')}</Text>
                {isCurrentDay && !isSelected && <View className="today-dot" />}
              </View>
            );
          })}
        </View>

        <Text className="quick-label text-muted">快捷选择</Text>
        <View className="quick-dates">
          <Button className="btn-outline quick-date-btn" onClick={() => handleDateSelect(new Date())}>
            今天
          </Button>
          <Button
            className="btn-outline quick-date-btn"
            onClick={() => {
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              handleDateSelect(yesterday);
            }}
          >
            昨天
          </Button>
          <Button
            className="btn-outline quick-date-btn"
            onClick={() => {
              const tomorrow = new Date();
              tomorrow.setDate(tomorrow.getDate() + 1);
              handleDateSelect(tomorrow);
            }}
          >
            明天
          </Button>
        </View>
      </View>
    </BottomSheet>
  );
}
