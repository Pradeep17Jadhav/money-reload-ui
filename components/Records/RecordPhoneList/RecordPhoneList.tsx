"use client";

import { useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import ListRow, { ListRows } from "@/components/Common/ListRow/ListRow";
import RecordDetailDialog from "@/components/Records/RecordDetailDialog/RecordDetailDialog";
import type { RecordStat } from "@/components/Workspace";

/** What a record looks like as a row, and what its details say. */
export type PhoneRecord = Omit<
  ComponentProps<typeof ListRow>,
  "onOpen" | "openLabel" | "testId" | "title"
> & {
  title: string;
  /** Under the name in the details. */
  subtitle: ReactNode;
  details: RecordStat[];
};

type Props<TItem> = {
  items: TItem[];
  getId: (item: TItem) => string;
  toRecord: (item: TItem) => PhoneRecord;
  onEdit: (item: TItem) => void;
  onDelete: (item: TItem) => void;
  /** Names the list. */
  label: string;
  hasSurface?: boolean;
  testId: string;
  canDelete?: (item: TItem) => boolean;
};

/** The records of a page on a phone, as on Tasks. A row opens its details, with Edit and Delete. */
const RecordPhoneList = <TItem,>({
  items,
  getId,
  toRecord,
  onEdit,
  onDelete,
  label,
  hasSurface,
  testId,
  canDelete,
}: Props<TItem>) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = items.find((item) => getId(item) === openId);
  const record = opened && toRecord(opened);

  const leaveFor = (action: (item: TItem) => void) => () => {
    setOpenId(null);
    if (opened) action(opened);
  };

  return (
    <>
      <ListRows label={label} hasSurface={hasSurface}>
        {items.map((item) => {
          const { subtitle: _subtitle, details: _details, ...row } = toRecord(item);

          return (
            <ListRow
              key={getId(item)}
              {...row}
              testId={testId}
              onOpen={() => setOpenId(getId(item))}
            />
          );
        })}
      </ListRows>
      {record && (
        <RecordDetailDialog
          open
          onClose={() => setOpenId(null)}
          title={record.title}
          icon={record.icon}
          amount={record.amount}
          subtitle={record.subtitle}
          stats={record.details}
          onEdit={leaveFor(onEdit)}
          onDelete={!opened || (canDelete?.(opened) ?? true) ? leaveFor(onDelete) : undefined}
        />
      )}
    </>
  );
};

export default RecordPhoneList;
