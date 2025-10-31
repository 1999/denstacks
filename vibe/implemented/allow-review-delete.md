Let's work on a new feature: allow deleting reviews.
Here are my draft notes for the implementation.

# Database changes

Existing records with "type: review" can have one optional more field - "deleted" (number, 0 or 1). When a review is deleted, add this field to the record with "deleted=1"

# Database migration

- remove index "byUniqueSourceLatestReview"
- add index "reviewsList" with keyPath ["type", "deleted", "isLatest", "createdAt"]

# Code changes

- StorageService.getAllReviews() should use the new index "reviewsList" to get the list of the reviews. As a second parameter of the keypath, we should only query up to "deleted=1" (excluding value=1) to get only non-deleted reviews.
- When a review is deleted, track this event with "ReviewDeleted" event via mixpanelTrack() method

# UI changes

- Each review in the BookDetailsPage should have a delete button.
- When user clicks on the delete button, delete the review and re-render the page
- When a review is deleted, make sure that the latest book review is marked as isLatest=1
