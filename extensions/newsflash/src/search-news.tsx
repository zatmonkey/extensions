import { List } from "@raycast/api";
import { showFailureToast, usePromise } from "@raycast/utils";
import { useRef, useState } from "react";
import { EventListItem } from "./EventListItem";
import { searchEvents } from "./newsflash";

export default function SearchNews() {
  const [searchText, setSearchText] = useState("");
  const abortable = useRef<AbortController>(null);

  const { isLoading, data: events } = usePromise(
    (query: string) => searchEvents(query, abortable.current?.signal),
    [searchText],
    {
      abortable,
      onError: (error) => {
        void showFailureToast(error, { title: "Search failed" });
      },
    },
  );

  return (
    <List
      isLoading={isLoading}
      isShowingDetail
      searchBarPlaceholder="Search corroborated news events…"
      onSearchTextChange={setSearchText}
      throttle
    >
      <List.EmptyView
        title={searchText ? "No matching events" : "No events yet"}
        description={
          searchText
            ? "Try a broader query — the free tiers only cover recent history."
            : "Newsflash has not returned any recent events."
        }
      />
      {(events ?? []).map((event) => (
        <EventListItem key={event.id} event={event} />
      ))}
    </List>
  );
}
