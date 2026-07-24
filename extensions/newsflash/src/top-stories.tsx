import { List } from "@raycast/api";
import { showFailureToast, usePromise } from "@raycast/utils";
import { useRef, useState } from "react";
import { EventListItem } from "./EventListItem";
import { CATEGORIES, topStories } from "./newsflash";

export default function TopStories() {
  const [category, setCategory] = useState("");
  const abortable = useRef<AbortController>(null);

  const { isLoading, data: events } = usePromise(
    (selected: string) => topStories(selected || undefined, abortable.current?.signal),
    [category],
    {
      abortable,
      onError: (error) => {
        void showFailureToast(error, { title: "Could not load top stories" });
      },
    },
  );

  return (
    <List
      isLoading={isLoading}
      isShowingDetail
      searchBarPlaceholder="Filter top stories…"
      searchBarAccessory={
        <List.Dropdown tooltip="Category" storeValue onChange={setCategory}>
          <List.Dropdown.Item title="All Categories" value="" />
          {CATEGORIES.map((value) => (
            <List.Dropdown.Item key={value} title={value} value={value} />
          ))}
        </List.Dropdown>
      }
    >
      <List.EmptyView
        title="No corroborated stories"
        description="No recent events with two or more independent sources in this category."
      />
      {(events ?? []).map((event) => (
        <EventListItem key={event.id} event={event} />
      ))}
    </List>
  );
}
