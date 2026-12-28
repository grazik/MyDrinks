type ListedEvents = {
  hasUpcomingEvents: boolean;
  hasPastEvents: boolean;
};

export const getBarClosedSuggestion = ({
  hasUpcomingEvents,
  hasPastEvents,
}: ListedEvents) => {
  if (hasUpcomingEvents && hasPastEvents) {
    return "See what's coming up, or browse past menus.";
  }

  if (hasUpcomingEvents) {
    return "See what's coming up.";
  }

  if (hasPastEvents) {
    return "Browse past menus below.";
  }

  return "New events will show up here.";
};
